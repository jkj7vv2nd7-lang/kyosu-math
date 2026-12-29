import { chromium } from '/home/hatch/workspace/kyosu-math/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const url = 'file:///home/hatch/workspace/kyosu-math-desktop/app/index.html';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const results = {};
for (const [name, vp] of [['pc1280', { width: 1280, height: 860 }], ['mobile390', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const errors = [], external = [], failed = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()); });
  page.on('requestfailed', r => failed.push(r.url() + ' ' + (r.failure()?.errorText || '')));
  await page.goto(url, { waitUntil: 'networkidle' }).catch(e => errors.push('goto ' + e.message));
  await page.waitForTimeout(2500);
  const info = await page.evaluate(() => ({
    title: document.title,
    toolbar: !!document.getElementById('kd-toolbar'),
    katexCount: document.querySelectorAll('.katex').length,
    lucideSvg: document.querySelectorAll('svg.lucide').length,
    chapterTextLen: (document.getElementById('chapter-container')?.innerText || '').length,
    headerBg: getComputedStyle(document.querySelector('header')).backgroundColor,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  await page.screenshot({ path: `/home/hatch/workspace/kyosu-math-desktop/shots/${name}-home.png` });
  results[name] = { info, errors, external, failed };
  if (name === 'pc1280') {
    // font size feature
    await page.click('#kd-font-up'); await page.click('#kd-font-up');
    results.fontAfter2Up = await page.evaluate(() => ({
      rootPx: document.documentElement.style.fontSize,
      prefs: localStorage.getItem('kyosu_desktop_prefs_v1'),
    }));
    await page.screenshot({ path: '/home/hatch/workspace/kyosu-math-desktop/shots/pc1280-font120.png' });
    // seed progress, export via download fallback
    await page.evaluate(() => {
      localStorage.setItem('kyosu_math_state_v3', JSON.stringify({
        readChapters: ['ch0', 'ch1'], notes: { ch1: 'テストメモ' }, activeChapterId: 'ch1', lang: 'ja'
      }));
    });
    const dlPromise = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);
    await page.click('#kd-export');
    const dl = await dlPromise;
    if (dl) { await dl.saveAs('/tmp/kd-export.json'); results.exportFile = fs.readFileSync('/tmp/kd-export.json', 'utf8'); }
    else results.exportFile = null;
    // import roundtrip: wipe then import the exported file (confirm auto-accept)
    page.on('dialog', d => d.accept());
    await page.evaluate(() => localStorage.removeItem('kyosu_math_state_v3'));
    const fcPromise = page.waitForEvent('filechooser', { timeout: 5000 });
    await page.click('#kd-import');
    const fc = await fcPromise;
    await fc.setFiles('/tmp/kd-export.json');
    await page.waitForTimeout(2500);
    results.afterImport = await page.evaluate(() => localStorage.getItem('kyosu_math_state_v3'));
    results.resumeToast = await page.evaluate(() => document.getElementById('toast')?.textContent);
    await page.screenshot({ path: '/home/hatch/workspace/kyosu-math-desktop/shots/pc1280-after-import.png' });
    // craft view + print template still works
    await page.click('[data-main-mode="craft"]');
    await page.waitForTimeout(1500);
    results.craft = await page.evaluate(() => ({
      templateLen: (document.getElementById('print-template-area')?.innerHTML || '').length,
      katex: document.querySelectorAll('.katex').length,
    }));
    await page.screenshot({ path: '/home/hatch/workspace/kyosu-math-desktop/shots/pc1280-craft.png' });
    // puzzles view
    await page.click('[data-main-mode="puzzles"]');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: '/home/hatch/workspace/kyosu-math-desktop/shots/pc1280-puzzles.png' });
    // EN toggle
    await page.click('[data-main-mode="book"]');
    await page.click('#btn-lang-toggle');
    await page.waitForTimeout(2000);
    results.enChapterLen = await page.evaluate(() => (document.getElementById('chapter-container')?.innerText || '').length);
    await page.screenshot({ path: '/home/hatch/workspace/kyosu-math-desktop/shots/pc1280-en.png' });
    results.pcErrorsFinal = errors; results.pcExternalFinal = external; results.pcFailedFinal = failed;
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
