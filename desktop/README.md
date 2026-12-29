# 『数の宇宙を旅する』デスクトップ版 v1.1.0

Windows / Mac / Linux で使える、完全オフラインのデスクトップ版です。無料で公開しています。

- ダウンロード: https://github.com/jkj7vv2nd7-lang/kyosu-math/releases
- Web版（無料）: https://jkj7vv2nd7-lang.github.io/kyosu-math/
- 収録内容はWeb版と同じ全18章（日英切替）です。

## デスクトップ版の機能
- 前回読んでいた章から開く（ウィンドウの大きさも覚えます）
- 文字サイズの調整（A− / A＋）
- 読書進捗とメモの書き出し・読み込み（JSON。Web版との受け渡しにも使えます）
- 表示中の章をPDFに保存

## 初回起動の警告について
個人制作のためOSの署名を付けていません。初回起動時に警告が出ることがあります。
- Windows: 「Windows によって PC が保護されました」→「詳細情報」→「実行」
- Mac: アプリを右クリック→「開く」。開けないときはターミナルで `xattr -cr "/Applications/数の宇宙を旅する.app"` を実行してください。
- Linux: AppImage は実行権限を付けて起動、または deb をインストールしてください。

※ 音声入力（マイク）はデスクトップ版では使えない場合があります。文字入力と読み上げは使えます。
※ 設定と進捗はご自分のPCの中だけに保存されます（保存キー `kyosu_math_state_v3`）。

## ビルド
```sh
cd desktop
npm install
npm run prepare   # ルートの index.html からオフライン版を生成
npm run build:css
npm run dist:linux  # または dist:win / dist:mac
```
