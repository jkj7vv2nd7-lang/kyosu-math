/** Tailwind Play CDN (3.4.17) の置き換え用。クラスは index.html 内の
 *  静的HTMLとJSテンプレート文字列の両方から抽出する。 */
module.exports = {
  content: ['./app/index.html', './app/manual.html', './app/assets/desktop.js'],
  corePlugins: { preflight: true },
  theme: { extend: {} },
  plugins: [],
};
