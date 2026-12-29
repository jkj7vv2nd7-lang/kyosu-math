# 『数の宇宙を旅する』デスクトップ版 v1.1.0

Windows / Mac（Appleシリコン・Intel）/ Linux で使える、完全オフラインのデスクトップ版です。無料で公開しています。

- Web版（無料）: https://jkj7vv2nd7-lang.github.io/kyosu-math/
- 収録内容はWeb版と同じ全18章（日英切替）です。インターネット接続のない教室や移動中でも使えます。

## デスクトップ版の機能
- 前回読んでいた章から開く（ウィンドウの大きさも覚えます）
- 文字サイズの調整（A− / A＋）
- 読書進捗とメモの書き出し・読み込み（JSON。Web版とのデータ受け渡しにも使えます）
- 表示中の章をPDFに保存

## ダウンロード
- Windows: `kyosu-math-1.1.0-win-setup-x64.exe`（インストーラー）/ `kyosu-math-1.1.0-win-portable-x64.exe`（ポータブル）
- Mac: `kyosu-math-1.1.0-mac-arm64.dmg`（Appleシリコン）/ `kyosu-math-1.1.0-mac-x64.dmg`（Intel）
- Linux: `kyosu-math-1.1.0-linux-x86_64.AppImage` / `kyosu-math-1.1.0-linux-amd64.deb`

## 初回起動の警告について
個人制作のためOSの署名を付けていません。初回起動時に警告が出ることがあります。
- Windows: 「Windows によって PC が保護されました」→「詳細情報」→「実行」
- Mac: アプリを右クリック→「開く」。開けないときはターミナルで `xattr -cr "/Applications/数の宇宙を旅する.app"` を実行してください。
- Linux: AppImage は実行権限を付けて起動、または deb をインストールしてください。

※ 音声入力（マイク）はデスクトップ版では使えない場合があります。文字入力と読み上げは使えます。
※ 設定と進捗はご自分のPCの中だけに保存されます。Web版から移る場合は、進捗の書き出し・読み込み（JSON）をお使いください。

不具合が出るかもしれません。実際にご使用の際に不具合がありましたら、note紹介記事のコメント欄からお知らせください。
