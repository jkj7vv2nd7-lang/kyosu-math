/* 『数の宇宙を旅する』デスクトップ版の追加機能。
   本体の保存キー kyosu_math_state_v3 は変更しない（読み書きは書き出し/読み込み時のみ）。
   デスクトップ用設定は別キー kyosu_desktop_prefs_v1 に保存する。 */
(function () {
  'use strict';
  var STATE_KEY = 'kyosu_math_state_v3';
  var PREFS_KEY = 'kyosu_desktop_prefs_v1';
  var bridge = window.kyosuDesktop || null;

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; }
  }
  function savePrefs(p) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('opacity-0');
    setTimeout(function () { el.classList.add('opacity-0'); }, 2600);
  }
  function isEn() {
    try {
      var s = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
      return s.lang === 'en';
    } catch (e) { return false; }
  }

  /* --- 文字サイズ --- */
  var prefs = loadPrefs();
  var fontScale = Math.min(140, Math.max(80, prefs.fontScale || 100));
  function applyFont() {
    document.documentElement.style.fontSize = (16 * fontScale / 100) + 'px';
  }
  applyFont();
  function stepFont(d) {
    fontScale = Math.min(140, Math.max(80, fontScale + d));
    prefs.fontScale = fontScale; savePrefs(prefs); applyFont();
    toast((isEn() ? 'Text size ' : '文字サイズ ') + fontScale + '%');
  }

  /* --- 進捗の書き出し / 読み込み --- */
  function exportData() {
    var state = {};
    try { state = JSON.parse(localStorage.getItem(STATE_KEY) || '{}'); } catch (e) {}
    return JSON.stringify({
      app: 'kyosu-math', kind: 'reading-progress', version: 1,
      exportedAt: new Date().toISOString(), state: state
    }, null, 2);
  }
  function importData(text) {
    var data = JSON.parse(text);
    var state = (data && data.state) ? data.state : data;
    if (!state || typeof state !== 'object') throw new Error('invalid');
    if (state.readChapters !== undefined && !Array.isArray(state.readChapters)) throw new Error('invalid');
    if (state.notes !== undefined && (typeof state.notes !== 'object' || state.notes === null)) throw new Error('invalid');
    var clean = {
      readChapters: Array.isArray(state.readChapters) ? state.readChapters.filter(function (x) { return typeof x === 'string'; }) : [],
      notes: state.notes || {},
      activeChapterId: typeof state.activeChapterId === 'string' ? state.activeChapterId : 'ch0',
      lang: state.lang === 'en' ? 'en' : 'ja'
    };
    localStorage.setItem(STATE_KEY, JSON.stringify(clean));
  }
  function doExport() {
    var name = 'kyosu-math-progress.json';
    if (bridge && bridge.exportProgress) {
      bridge.exportProgress(name, exportData()).then(function (r) {
        if (r && r.ok) toast(isEn() ? 'Progress exported.' : '読書進捗を書き出しました');
      });
      return;
    }
    var blob = new Blob([exportData()], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast(isEn() ? 'Progress exported.' : '読書進捗を書き出しました');
  }
  function doImport() {
    var msg = isEn()
      ? 'Replace your current reading progress and notes with the file contents?'
      : 'いまの読書進捗とメモを、ファイルの内容で置き換えます。よろしいですか？';
    if (bridge && bridge.importProgress) {
      bridge.importProgress().then(function (r) {
        if (!r || !r.ok) return;
        if (!window.confirm(msg)) return;
        try { importData(r.text); location.reload(); }
        catch (e) { toast(isEn() ? 'That file could not be read.' : 'そのファイルは読み込めませんでした'); }
      });
      return;
    }
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'application/json,.json';
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      f.text().then(function (text) {
        if (!window.confirm(msg)) return;
        try { importData(text); location.reload(); }
        catch (e) { toast(isEn() ? 'That file could not be read.' : 'そのファイルは読み込めませんでした'); }
      });
    });
    input.click();
  }

  /* --- この章をPDF / 印刷 --- */
  function doPdf() {
    document.body.classList.add('kd-print-book');
    var done = function () { document.body.classList.remove('kd-print-book'); };
    if (bridge && bridge.savePdf) {
      bridge.savePdf().then(function (r) {
        done();
        if (r && r.ok) toast(isEn() ? 'PDF saved.' : 'PDFを保存しました');
      }).catch(done);
    } else {
      setTimeout(function () { window.print(); done(); }, 60);
    }
  }

  /* --- ツールバー --- */
  function buildToolbar() {
    var langBtn = document.getElementById('btn-lang-toggle');
    if (!langBtn || document.getElementById('kd-toolbar')) return;
    var bar = document.createElement('div');
    bar.id = 'kd-toolbar';
    bar.innerHTML =
      '<button id="kd-font-down" title="文字を小さく / Smaller text">A−</button>' +
      '<button id="kd-font-up" title="文字を大きく / Larger text">A＋</button>' +
      '<button id="kd-export" title="読書進捗とメモをファイルに書き出す / Export progress">⇩<span class="kd-label"> 書き出し</span></button>' +
      '<button id="kd-import" title="書き出した進捗ファイルを読み込む / Import progress">⇧<span class="kd-label"> 読み込み</span></button>' +
      '<button id="kd-pdf" title="表示中の章をPDFに保存（ブラウザでは印刷）/ Save chapter as PDF">PDF</button>';
    langBtn.parentNode.insertBefore(bar, langBtn);
    document.getElementById('kd-font-down').addEventListener('click', function () { stepFont(-10); });
    document.getElementById('kd-font-up').addEventListener('click', function () { stepFont(10); });
    document.getElementById('kd-export').addEventListener('click', doExport);
    document.getElementById('kd-import').addEventListener('click', doImport);
    document.getElementById('kd-pdf').addEventListener('click', doPdf);
  }


  /* --- 読み上げの代替（OSのコマンド経由）への橋渡し --- */
  if (bridge && bridge.ttsSpeak) {
    window.__kdTtsPlatform = bridge.platform || '';
    var ttsCallbacks = null;
    var ttsToken = 0;
    if (bridge.onTtsEnded) {
      bridge.onTtsEnded(function (payload) {
        var entry = ttsCallbacks;
        ttsCallbacks = null;
        if (!entry) return;
        var cb = entry.cb;
        if (payload && payload.error) cb.onerror && cb.onerror(payload.error);
        else cb.onend && cb.onend();
      });
    }
    window.__kdDesktopSpeak = function (text, lang, callbacks) {
      var my = ++ttsToken;
      ttsCallbacks = { token: my, cb: callbacks || {} };
      bridge.ttsSpeak(text, lang).then(function (r) {
        /* 前の読み上げの遅れた結果で、今の読み上げを切り替えない */
        if (!ttsCallbacks || ttsCallbacks.token !== my) return;
        if (r && r.ok) {
          if (ttsCallbacks.cb.onstart) ttsCallbacks.cb.onstart();
        } else {
          var cb = ttsCallbacks.cb;
          ttsCallbacks = null;
          if (cb.onerror) cb.onerror((r && r.error) || 'tts-unavailable');
        }
      }).catch(function () {
        if (!ttsCallbacks || ttsCallbacks.token !== my) return;
        var cb = ttsCallbacks.cb;
        ttsCallbacks = null;
        if (cb.onerror) cb.onerror('tts-unavailable');
      });
      return true;
    };
    window.__kdDesktopStop = function () {
      ttsToken++;
      ttsCallbacks = null;
      if (bridge.ttsStop) bridge.ttsStop().catch(function () {});
    };
  }

  /* メニュー（Electron）からの操作 */
  window.__kd = { stepFont: stepFont, doExport: doExport, doImport: doImport, doPdf: doPdf };

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=')) { e.preventDefault(); stepFont(10); }
    if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); stepFont(-10); }
    if ((e.ctrlKey || e.metaKey) && e.key === '0') {
      e.preventDefault(); fontScale = 100; prefs.fontScale = 100; savePrefs(prefs); applyFont();
      toast((isEn() ? 'Text size ' : '文字サイズ ') + '100%');
    }
  });

  function init() {
    buildToolbar();
    /* 前回の続きから開いたことを知らせる（章の復元自体は本体の保存機能） */
    try {
      var s = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
      if (s.activeChapterId && s.activeChapterId !== 'ch0') {
        setTimeout(function () {
          toast(s.lang === 'en' ? 'Welcome back — reopened where you left off.' : '前回の続きから開きました');
        }, 900);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
