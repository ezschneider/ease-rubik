import { expect, test } from '@playwright/test';
import { VIEWPORTS, seedSession, waitSceneReady } from './helpers';

async function audit(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const small: string[] = [];
    const targets: string[] = [];
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent?.trim();
      const el = n.parentElement;
      if (!t || !el || !visible(el) || el.closest('canvas, script, style')) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 && r.height <= 1) continue; // sr-only
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 17.99) small.push(`${fs}px "${t.slice(0, 30)}"`);
    }
    for (const el of document.querySelectorAll('button, a, input, summary, [role=button]')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      // Checkbox inputs are wrapped by a label that is the real target.
      const box = el instanceof HTMLInputElement && el.closest('label') ? el.closest('label')!.getBoundingClientRect() : r;
      if (box.height < 47.5 || box.width < 47.5) {
        targets.push(`${Math.round(box.width)}x${Math.round(box.height)} "${(el.textContent ?? el.tagName).trim().slice(0, 30)}"`);
      }
    }
    return {
      small,
      targets,
      hScroll: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
}

for (const vp of VIEWPORTS) {
  test(`a11y metrics at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await seedSession(page, 2);
    await page.goto('/');
    const results: Record<string, unknown> = {};
    results.home = await audit(page);
    await page.getByTestId('home-resume').click();
    await page.getByTestId('control-next').click();
    results.step = await audit(page);
    await page.getByRole('button', { name: /não ficou igual/i }).click();
    results.stepHelp = await audit(page);
    console.log(vp.name, JSON.stringify(results));
    for (const [k, v] of Object.entries(results) as [string, Awaited<ReturnType<typeof audit>>][]) {
      expect.soft(v.small, `${k} small fonts`).toEqual([]);
      expect.soft(v.targets, `${k} small targets`).toEqual([]);
      expect.soft(v.hScroll, `${k} horizontal scroll`).toBe(false);
    }
  });
}

// Contrast (AA) and font audit for the single candy theme.
async function contrast(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const parse = (c: string): number[] => {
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
    const bad: string[] = [];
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
      const ratio = (Math.max(lum(fgm), lum(bg)) + 0.05) / (Math.min(lum(fgm), lum(bg)) + 0.05);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) bad.push(`${ratio.toFixed(2)} (${size}px) "${t.slice(0, 30)}"`);
    }
    return bad;
  });
}

test('contrast AA and fonts loaded (candy)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await seedSession(page, 0);
  await page.goto('/');
  const bad: string[] = (await contrast(page)).map((b) => `home ${b}`);
  await page.getByTestId('home-resume').click();
  await waitSceneReady(page);
  bad.push(...(await contrast(page)).map((b) => `step ${b}`));
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return { fredoka: document.fonts.check('16px Fredoka'), nunito: document.fonts.check('16px Nunito') };
  });
  expect(fonts.fredoka, 'Fredoka loaded').toBe(true);
  expect(fonts.nunito, 'Nunito loaded').toBe(true);
  expect(bad, 'AA contrast').toEqual([]);
});
