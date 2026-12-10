import { expect, test } from '@playwright/test';
import { QA_DIR, seedSession, waitSceneReady } from './helpers';

const THEMES = ['candy', 'storybook', 'bold'] as const;
const VPS = [{ name: '360x740', width: 360, height: 740 }, { name: '1440x900', width: 1440, height: 900 }];
const DIR = `${QA_DIR}/variants`;

// Contrast + font audit, run per theme. Reports ratios as annotations and fails below AA.
async function audit(page: import('@playwright/test').Page) {
  return page.evaluate(async () => {
    const parse = (c: string): [number, number, number, number] => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return [0, 0, 0, 1];
      const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      return [p[0], p[1], p[2], p[3] ?? 1];
    };
    const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const lum = (c: number[]) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const bgOf = (el: Element | null): number[] => {
      const layers: number[][] = [];
      for (let e = el; e; e = e.parentElement) {
        const c = parse(getComputedStyle(e).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] >= 1) break;
      }
      let base = [255, 255, 255];
      for (const l of layers.reverse()) base = base.map((b, i) => l[i] * l[3] + b * (1 - l[3]));
      return base;
    };
    const rows: { text: string; ratio: number; size: number; large: boolean }[] = [];
    const seen = new Set<string>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent?.trim();
      const el = n.parentElement;
      if (!t || !el || el.closest('canvas,script,style')) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue;
      const cs = getComputedStyle(el);
      const fg = parse(cs.color);
      const bg = bgOf(el);
      const fgm = [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
      const a = lum(fgm) + 0.05, b = lum(bg) + 0.05;
      const ratio = Math.max(a, b) / Math.min(a, b);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
      const key = t.slice(0, 40);
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ text: key, ratio: Math.round(ratio * 100) / 100, size, large });
    }
    await document.fonts.ready;
    const root = getComputedStyle(document.documentElement);
    const fam = (v: string) => root.getPropertyValue(v).split(',')[0].trim().replace(/['"]/g, '');
    const display = fam('--font-display'), body = fam('--font-body');
    return {
      rows, display, body,
      displayLoaded: [...document.fonts].some((f) => f.family.replace(/['"]/g, '') === display && f.status === 'loaded'),
      bodyLoaded: [...document.fonts].some((f) => f.family.replace(/['"]/g, '') === body && f.status === 'loaded'),
      cubeBg: bgOf(document.querySelector('canvas')?.parentElement ?? null),
    };
  });
}

for (const theme of THEMES) {
  test.describe(theme, () => {
    for (const vp of VPS) {
      test(`captures ${vp.name}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const shot = async (n: string) => { await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${DIR}/${theme}-${n}-${vp.name}.png` }); };

        await page.goto(`/?theme=${theme}`);
        await page.waitForTimeout(1500);
        await shot('home');
        const homeAudit = await audit(page);

        await seedSession(page, 0);
        await page.goto(`/?theme=${theme}`);
        await page.getByTestId('home-resume').click();
        await waitSceneReady(page);
        await page.getByTestId('speed-0.5').click();
        await page.getByTestId('control-play').click();
        await page.waitForTimeout(600);
        console.log(`SCROLL ${theme} ${vp.name} scrollY=${await page.evaluate(() => window.scrollY)} speedBottom=${await page.getByTestId('speed-1.5').evaluate((e) => Math.round(e.getBoundingClientRect().bottom + window.scrollY))}`);
        await shot('step');
        const stepAudit = await audit(page);

        // Finish: seed the last stage, play it out.
        await seedSession(page, 7);
        await page.goto(`/?theme=${theme}`);
        await page.getByTestId('home-resume').click();
        await waitSceneReady(page);
        await page.getByTestId('speed-1.5').click();
        await page.getByTestId('control-play').click();
        await page.getByTestId('step-next-stage').waitFor({ timeout: 150_000 });
        await page.getByTestId('step-next-stage').click();
        await expect(page.getByTestId('finish-restart')).toBeVisible();
        await page.waitForTimeout(1500);
        await shot('finish');
        const finishAudit = await audit(page);

        const bad: string[] = [];
        for (const [name, a] of [['home', homeAudit], ['step', stepAudit], ['finish', finishAudit]] as const) {
          for (const r of a.rows) if (r.ratio < (r.large ? 3 : 4.5)) bad.push(`${name}: ${r.ratio} (${r.size}px${r.large ? ' large' : ''}) "${r.text}"`);
        }
        console.log(`AUDIT ${theme} ${vp.name} fonts display=${homeAudit.display}:${homeAudit.displayLoaded} body=${homeAudit.body}:${homeAudit.bodyLoaded} cubeBg=${stepAudit.cubeBg.map(Math.round)} lowContrast=${JSON.stringify(bad)}`);
        expect(homeAudit.displayLoaded, 'display font loaded').toBe(true);
        expect(homeAudit.bodyLoaded, 'body font loaded').toBe(true);
        expect(bad, 'AA contrast').toEqual([]);
      });
    }
  });
}
