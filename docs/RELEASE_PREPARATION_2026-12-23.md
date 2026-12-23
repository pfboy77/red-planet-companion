# Board Keep リリース準備結果 — 2026年12月23日

## 判定

ローカルの自動テスト、実機向けReleaseビルド、開発用署名付きArchiveの作成は成功しました。App Store用IPAの書き出し・TestFlightへのアップロード・審査提出は未完了です。

対象は `8dafe95` のアプリ実装。今回の追加変更はCI設定、撮影用UIテスト、提出資料のみです。新たなコミット・プッシュは行っていません。

## 自動検証の実績

| 検証 | 結果 |
|---|---|
| Web `CI=true npm test -- --watchAll=false --runInBand` | 4 suites / 42 tests 成功 |
| TypeScript `tsc --noEmit` | 成功 |
| Web `npm run build` | 成功 |
| Server `npm test` | 通信統合テストを含む56 tests 成功 |
| Protocol `npm test` | 61 checks 成功 |
| iPhone 17 Pro Max / iOS 26.5 | 単体68 tests、既存UI 8 tests成功。追加撮影テスト1件も成功 |
| iPad Pro 13-inch (M5) / iOS 26.5 | 単体68 tests、撮影を含むUI 9 tests成功 |
| 実機向け署名なしReleaseビルド | BUILD SUCCEEDED |
| 署名付きArchive | ARCHIVE SUCCEEDED。Apple Development署名。codesign検証成功 |
| App Store Connect用IPA export | 失敗。配布用プロファイル不足とプロバイダー認証エラー |

実行ログ・結果バンドルは `.validation/release-2026-12-23/` に保存しました。このフォルダはGit対象外です。既存依存関係で検証し、依存関係の追加・インストールは行っていません。

## CIで発見・修正した問題

[最新コミットのCI](https://github.com/pfboy77/red-planet-companion/actions/runs/51359401094)ではWebとServerジョブは成功、Protocolジョブは失敗、確認時点でiOSジョブは実行中でした。

Protocol検証が `SessionManager` を読み込むため、`server` の依存関係も必要ですが、独立したCIジョブには未インストールでした。直前の実行でも `ERR_MODULE_NOT_FOUND: better-sqlite3` を確認しました。

`.github/workflows/ci.yml` のProtocolジョブへ既存server依存関係の `npm ci` を追加し、キャッシュキーにserverのlockfileも追加しました。YAML構文検証とローカルProtocol 61 checksは成功。修正は未プッシュのため、変更後のGitHub Actions成功は未確認です。

## スクリーンショット

ネイティブアプリをXCUITestで操作し、ホーム、ソロ資源管理、アプリ情報を撮影しました。ライトテーマ・縦向きで、合成・拡大縮小はしていません。6枚を目視確認済みです。

| 端末 | PNGサイズ | 保存先 |
|---|---|---|
| iPhone 17 Pro Max | 1320 × 2868 | `.validation/release-2026-12-23/screenshots/iphone-6.9/` |
| iPad Pro 13-inch (M5) | 2064 × 2752 | `.validation/release-2026-12-23/screenshots/ipad-13/` |

ZIP: `.validation/release-2026-12-23/BoardKeep-AppStore-Screenshots.zip`

各端末の `01-home.png`、`02-resources.png`、`03-about.png` を収録。資源画面は実際にTRを25へ変更し産出したソロ状態です。マルチプレイの同期を撮影した画像は含みません。アップロード時にApp Store Connectの対象スクリーンショット枠で受け入れられることを確認してください。

再撮影はUIテスト `teraformingmars2UITests/testCaptureAppStoreScreenshots()` を対象端末で実行し、`xcresulttool export attachments` で同じテストの添付画像を書き出します。

## Archiveと配布用署名

Archive: `.validation/release-2026-12-23/BoardKeep.xcarchive`

- Bundle ID: `com.pfio.gameboard`
- 表示名: Board Keep
- Version / Build: 1.0 / 1
- 選択中のTeam: `44CTC49RLP`
- Archiveのコード署名: Apple Development（App Store配布用の検証完了を意味しません）

`xcodebuild -exportArchive` を `method=app-store-connect`、ローカル書き出し先で実行しました。アップロードは行っていません。主なエラーは以下です。

```text
No provider associated with App Store Connect user
No profiles for 'com.pfio.gameboard' were found
```

ユーザーよりApple Developer登録とApp Store Connectのアプリ作成は完了済みと回答あり。未登録と判断せず、Xcodeが正しいApple Account・Teamを認識しているか、作成済みアプリのBundle IDと一致しているか、配布用プロファイルを利用できるかを確認する必要があります。証明書・秘密鍵の表示やコピー、新規証明書作成、プロビジョニング自動更新は行っていません。XcodeのGUI確認は操作ツールのタイムアウトによりできませんでした。

所有者側の次の確認はXcodeのSettings → Accountsと、Organizerの該当Archive → Distribute Appです。正しいアカウント・Team・Bundle IDを確認した後、配布用署名とApp Store Connect認証を再検証してください。証明書や秘密情報をチャットへ貼り付ける必要はありません。

## 説明文・審査手順

- `docs/APP_STORE_METADATA.md`: 日本語説明、サブタイトル、キーワード、プロモーションテキスト、初回リリース案内、公開URL、著作権。
- `docs/APP_REVIEW_NOTES.md`: 英語のソロ・マルチ操作手順、再接続・削除の説明、参照サーバー起動方法、レビューアクセス準備。

App Store Connectへの転記・アップロードは未実施です。既存アプリレコードと照合して利用してください。

## 手動確認の記録

ユーザーから、このチャットでLANマルチプレイの簡単な動作確認について「問題なさそう」と報告あり。詳細な操作・端末・OSの記録はないため、全手動項目を完了とは扱いません。

ユーザーの実機に対するローカルネットワーク許可・拒否、バックグラウンド復帰、VoiceOver、TestFlight版は今回の自動検証だけでは確認できません。

## 未完了の提出作業

1. 上述のXcodeアカウント・配布用プロファイルを確認し、App Store用の書き出し／検証を成功させる。
2. CI修正をコミット・プッシュ後、変更後の全ジョブ成功を確認する。
3. 審査中に到達できるマルチプレイサーバーと運用主体を決める。現在のLAN用 `ws://192.168.10.117:8080/ws` は外部審査用ではない。PFIOがサーバーを提供するなら公開済みポリシーと実運用を一致させる。
4. App Store Connectでレビュー担当者情報、価格・地域、年齢区分、App Privacy、輸出コンプライアンス、権利関連の回答を実態に基づき確認する。
5. スクリーンショットとメタデータを設定し、TestFlightアップロードと実機確認を経て提出する。

新たな有料サービス、公開サーバー、証明書は作成していません。今回の作業でアプリの公開・審査提出はしていません。
