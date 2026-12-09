import { test } from '@playwright/test';
import fs from 'node:fs';
import { QA_DIR } from './helpers';

// Builds side-by-side comparison images from the per-theme captures (run after themes.spec).
const DIR = `${QA_DIR}/variants`;
const THEMES = ['candy', 'storybook', 'bold'];
const PAIRS = [
  ['home', '360x740'], ['step', '360x740'], ['finish', '360x740'],
  ['home', '1440x900'], ['step', '1440x900'], ['finish', '1440x900'],
] as const;

for (const [screen, vp] of PAIRS) {
  test(`compare ${screen} ${vp}`, async ({ page }) => {
    const [w, h] = vp.split('x').map(Number);
    const panels = THEMES.map((t) => {
      const b64 = fs.readFileSync(`${DIR}/${t}-${screen}-${vp}.png`).toString('base64');
      return `<figure><figcaption>${t}</figcaption><img src="data:image/png;base64,${b64}" width="${w}" height="${h}"></figure>`;
    }).join('');
    await page.setViewportSize({ width: (w + 24) * 3 + 24, height: h + 90 });
    await page.setContent(`<style>body{margin:0;padding:12px;background:#222;display:flex;gap:24px;font:bold 36px sans-serif;color:#fff}
      figure{margin:0}figcaption{text-align:center;padding:8px}img{display:block;border:2px solid #888}</style>${panels}`);
    await page.screenshot({ path: `${DIR}/compare-${screen}-${vp}.png`, fullPage: true });
  });
}
