// ルートの index.html（Web版）から、オフライン用デスクトップ版 app/index.html を生成する。
// 保存キー kyosu_math_state_v3 は変更しない。CDN参照を同梱アセットへ差し替えるだけ。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const desktopDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repoRoot = path.dirname(desktopDir);
const appDir = path.join(desktopDir, 'app');
fs.mkdirSync(path.join(appDir, 'assets', 'katex', 'fonts'), { recursive: true });

// Windowsチェックアウトでは改行がCRLFになるため、置換前にLFへ正規化する
let html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8').replace(/\r\n?/g, '\n');
const replacements = [
  ['<script src="https://cdn.tailwindcss.com/3.4.17"></script>',
   '<link rel="stylesheet" href="assets/tailwind.css" />'],
  ['<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />',
   '<link rel="stylesheet" href="assets/katex/katex.css" />'],
  ['<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>',
   '<script defer src="assets/katex/katex.js"></script>'],
  ['<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>',
   '<script defer src="assets/katex/katex-auto.js"></script>'],
  ['<script src="https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js"></script>',
   '<script src="assets/lucide.js"></script>\n  <link rel="stylesheet" href="assets/desktop.css" />\n  <script defer src="assets/desktop.js"></script>'],
  ["@import url('https://fonts.googleapis.com/css2?family=Klee+One:wght@400;600&family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@500;700;900&display=swap');\n",
   '/* デスクトップ版: Webフォントは使わずシステムフォントで表示（オフライン対応） */'],
  ["font-family: 'Noto Sans JP', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;",
   "font-family: 'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', 'Yu Gothic UI', 'Yu Gothic', 'Meiryo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;"],
  ["font-family: 'Noto Serif JP', 'Yu Mincho', 'Hiragino Mincho ProN', serif;",
   "font-family: 'Noto Serif JP', 'Hiragino Mincho ProN', 'Yu Mincho', 'YuMincho', 'MS PMincho', serif;"],
];
for (const [from, to] of replacements) {
  if (!html.includes(from)) throw new Error('置換対象が見つかりません: ' + from.slice(0, 80));
  html = html.replace(from, to);
}
if (/https:\/\/(cdn\.tailwindcss|cdn\.jsdelivr|unpkg\.com|fonts\.googleapis)/.test(html)) {
  throw new Error('CDN参照が残っています');
}
fs.writeFileSync(path.join(appDir, 'index.html'), html);
fs.copyFileSync(path.join(repoRoot, 'manual.html'), path.join(appDir, 'manual.html'));
fs.copyFileSync(path.join(repoRoot, 'apple-touch-icon.png'), path.join(appDir, 'apple-touch-icon.png'));

// KaTeX / Lucide は node_modules から同梱（フォント含む）
const nm = path.join(desktopDir, 'node_modules');
fs.copyFileSync(path.join(nm, 'katex/dist/katex.min.js'), path.join(appDir, 'assets/katex/katex.js'));
fs.copyFileSync(path.join(nm, 'katex/dist/contrib/auto-render.min.js'), path.join(appDir, 'assets/katex/katex-auto.js'));
let katexCss = fs.readFileSync(path.join(nm, 'katex/dist/katex.min.css'), 'utf8');
// woff2 のみ残す（woff/ttf 参照を除去）
katexCss = katexCss.replace(/,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g, '');
fs.writeFileSync(path.join(appDir, 'assets/katex/katex.css'), katexCss);
for (const f of fs.readdirSync(path.join(nm, 'katex/dist/fonts'))) {
  if (f.endsWith('.woff2')) fs.copyFileSync(path.join(nm, 'katex/dist/fonts', f), path.join(appDir, 'assets/katex/fonts', f));
}
fs.copyFileSync(path.join(nm, 'lucide/dist/umd/lucide.min.js'), path.join(appDir, 'assets/lucide.js'));
console.log('prepare-app: app/index.html generated,', html.length, 'chars');
