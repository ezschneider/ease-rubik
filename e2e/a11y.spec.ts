import { expect, test } from '@playwright/test';
import { VIEWPORTS, seedSession } from './helpers';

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
