# iOS release readiness 実装・検証記録

## Game Boardへの表示名変更と確認（2026-12-21）

- iOSのホーム、アプリ情報、Info.plistの表示名・Bundle名を `Game Board` へ変更。
- ストア用サブタイトルは実装済み機能に合わせて `ボードゲームの資源・TR管理`。
- 現行の提出文書とローカルのサポートサイト／ポリシー下書きを更新。GitHub Pagesの再公開とApp Store Connectへの登録は未実施。
- Bundle ID `hoshino.redplanetcompanion`、内部製品名 `RedPlanetCompanion`、保存キーを維持。以下の旧記録は当時の名称・検証結果。
- 既存の再接続関連の未コミット修正を保持した作業ツリーで確認。今回そのロジックは変更していない。

検証ログ: `.validation/game-board/`（git対象外）。既存依存関係を使用し、依存関係の追加・再インストールは行っていない。

| 検証 | 結果 |
|---|---|
| Server `npm test` | 55件成功 |
| Protocol `npm test` | 53件成功 |
| iPhone 17 Pro Max / iOS 26.5 | 単体63件・UI8件成功（ホームとアプリ情報の新名称確認を含む） |
| 署名なしReleaseビルド | 成功。生成されたInfo.plistでも `Game Board` と既存Bundle IDを確認 |
| Xcode / SDK | 26.6 / 26.5、プロジェクトのツールチェーン要件を満たす |
| plist / HTMLのローカルリンク・名称 / diff | 成功 |

### 確認できた未修正の不具合

ソロの資源入力に上限検証がなく、`GameReducer.applyAdd` の加算もオーバーフローを検査しない。資源量0へ `9223372036854775807`（Int.max）を加算した後、さらに1を加算するとクラッシュする。現行Domainコードをそのままコンパイルした再現プログラムで終了コード -5 を確認。入力欄は `Int` へ変換し、`setDelta` はその値を保持するため、入力経路から到達可能。同様に上限近くの値で産出処理にも加算の確認が必要。再現プログラムとログは `.validation/game-board/overflow-check.swift` / `overflow-check.log`。

### この確認の限界と提出前の残作業

- 網羅的なコード監査・権利調査ではない。`Game Board` のストア名利用可否と商標は未確認。
- 実機、iPadでの今回の再検証、署名付きArchive／TestFlight、GitHub上のアプリCIは未実施。
- Apple Developer登録、公開する運営者・連絡先、ポリシー／サポート本文、アプリ内仮URL置換、審査担当者がマルチプレイを確認する方法、スクリーンショットとストア設定が残る。
- 利用者がサーバーを用意する運用方針は確定。アプリ開発者が一般利用者向けサーバーを提供する前提ではない。

---

検証日: 2026-09-21 / 対象ブランチ: `codex/feature/server-registry-and-persistence`。
ローカル実装と検証の記録です。App Store提出完了や承認を示すものではありません。

## Pre-merge follow-up（2026-09-21）

対象HEAD: `faf0d662c6607bf985f3dc3a4b6afb5fbd54853e`。以下は今回の追加修正です。後段の記録は前回実装時の検証です。

- 保存済み `ServerResumeCredentials` と、作成用 `createRoomMode`、参加用 `joinSessionIDInput` / `joinCodeInput` を分離。アクティブなsessionID / joinCode / roomModeは外部から変更不可。
- 接続開始時に要求内容を固定し、再接続要求は選択サーバーの保存済みメタデータとKeychainだけから作成。エラーによる削除は送信した再接続情報と現在の保存情報・トークンが一致する場合に限定。手動Create/Join失敗では以前の保存情報を削除しない。
- Join成功応答から、実際に送信したSession ID / Join codeと返されたプレイヤー・モード・トークンを保存。Createは成功応答後に保存。
- 個別Keychain削除が失敗した場合、メタデータとサーバープロファイルを保持し、再試行可能なエラーを表示。URL変更も削除成功まで反映しない。明示破棄・退出確認・認証失敗・旧形式移行でも削除結果を扱う。
- Private→Friends成功時の古いトークン削除が失敗した場合、現在のFriendsゲームは継続し、以前のPrivateメタデータとトークンを組で保持。以後の状態受信時に保存を再試行する。再起動・再接続は保存に成功した情報を使う。
- Debug / Release製品名、schemeの参照、テストホスト、単体テストのmodule importを更新。ソースフォルダ・target・scheme名は維持。
- サーバー管理画面にも削除エラーを表示。フォーム変更後の保存情報保持をUIテストに追加。

製品の実物のInfo.plistと実行ファイルを検証:

| 項目 | 値 |
|---|---|
| Bundle ID | `hoshino.redplanetcompanion` |
| Display name / Bundle name | `Red Planet Companion` |
| Product / executable | `RedPlanetCompanion` |
| .app | `RedPlanetCompanion.app` |

今回のログとビルド生成物は `.validation/pre-merge/`（git対象外）。依存関係の追加・lockfile変更なし。以下のNode検証は既存依存関係を使用。

```bash
CI=true npm test -- --watchAll=false
npm run build
npm exec --no -- tsc --noEmit
(cd server && npm test)
(cd protocol && npm test)
xcodebuild -version
xcrun --sdk iphoneos --show-sdk-version
bash ios/teraformingmars2/scripts/validate_release_toolchain.sh
xcodebuild -project ios/teraformingmars2/teraformingmars2.xcodeproj \
  -scheme teraformingmars2 \
  -destination 'platform=iOS Simulator,id=CEF9180E-A626-458A-A90C-E077A888B010' \
  -derivedDataPath .validation/pre-merge/DerivedData -parallel-testing-enabled NO test
xcodebuild -project ios/teraformingmars2/teraformingmars2.xcodeproj \
  -scheme teraformingmars2 \
  -destination 'platform=iOS Simulator,id=84A4F401-8055-472E-888F-4A656A083BE4' \
  -derivedDataPath .validation/pre-merge/iPadDerivedData -parallel-testing-enabled NO test
xcodebuild -project ios/teraformingmars2/teraformingmars2.xcodeproj \
  -scheme teraformingmars2 -configuration Release -destination 'generic/platform=iOS' \
  -derivedDataPath .validation/pre-merge/ReleaseDerivedData CODE_SIGNING_ALLOWED=NO build
plutil -lint ios/teraformingmars2/Info.plist ios/teraformingmars2/PrivacyInfo.xcprivacy
git diff --check
```

| 検証 | 今回の結果 |
|---|---|
| Web tests / build / tsc | 3 suites / 36 tests成功、build成功、型チェック成功 |
| Server | 55 tests成功 |
| Protocol | 53 checks成功 |
| iPhone 17 Pro Max / iOS 26.5 | 単体63 tests / UI8 tests成功 |
| iPad Pro 11-inch (M5) / iOS 26.5 | 単体63 tests / UI8 tests成功 |
| unsigned Release | BUILD SUCCEEDED、製品識別情報も確認 |
| toolchain / plist / diff | Xcode 26.6 / SDK 26.5、すべて成功 |
| Web `npm ci` | 未完了。自動承認レビューが実行前に拒否。依存関係変更・外部通信の明示承認待ち |
| Server `npm ci` | 未実行。同じ承認待ち |
| Protocol `npm ci` | 未実行。同じ承認待ち |

iPhone最終テストの初回実行は、単体63件成功後にUI3件が `Test crashed with signal term.` で失敗しました（`iphone-final.log` / xcresultで確認）。再実行ではJoin code欄のキーボードフォーカス失敗と別アプリによる割り込みを確認しました。入力後のスクロールをテストに追加し、専用端末を作成しましたがiOS初期データ移行が停止したため停止しました。停止中だった既存iPhone 17 Pro Maxでは最終コードの単体63件・UI8件がすべて成功しました（`iphone-max.log`）。iPadも最終コードで単体63件・UI8件がすべて成功しました（`ipad-final.log`）。作成した専用端末2台は停止状態で残しています。

既存CIの `pull_request` とmainへのpushトリガーを確認済み。GitHub Actionsの実行・commit・push・PR作成・mergeは今回実施していません。`npm ci` の3か所の成功が未確認のため、文書のDefinition of Doneを完全達成したとは判定していません。

公開Privacy Policy URL、公開Support URL、審査用マルチプレイサーバー、実機検証、署名付きArchive / TestFlight、App Store Connect設定、必要なIP・コンテンツ権利確認は引き続きリリース前に必要です。App Privacyはユーザー運営／開発者運営サーバーの区別を維持し、収集なしとは一律に結論していません。追加のVoiceOver・Dynamic Type・テーマ別の手動チェックも実機検証に残ります。

## Implemented

- Debug/ReleaseおよびテストのBundle IDを `hoshino.redplanetcompanion` 系へ変更。表示用Bundle名もRed Planet Companionに統一し、ソース・scheme名を維持。
- iOSの再接続メタデータとKeychainトークンをサーバープロファイル別に保存。A→B→A、再起動、B削除、AのURL変更を回帰テストで確認。
- 旧形式は接続先を確認してから移行。Keychain書込み失敗時は旧情報を維持。曖昧な移行元URLを固定し、後のサーバー選択を元の接続先と誤認しない。
- 到達不能なサーバーからの退出失敗後に、再試行／キャンセル／確認付きの端末内再接続情報破棄→ソロ開始を追加。遅延応答を防ぐため退出失敗時の接続も終了。
- アプリ所有の保存データ・全Keychain再接続トークンを一括削除するメソッドと確認UIを追加。他コンポーネントのUserDefaultsを保持。
- About画面にバージョン、プライバシー／サポートリンク、MITライセンス、非公式アプリの免責表示を追加。
- サーバーの参加コードを `node:crypto.randomInt` に変更。保持期限に基づく掃除を起動時とセッション作成時に追加。
- プライバシー、審査手順、IP、公開サーバー運用、実機チェックリストを更新。CIでXcode/SDKを検証し、単体・UIテストと署名なしReleaseビルドを実行する構成へ変更。

主な変更ファイル:

- `ios/teraformingmars2/{GameViewModel,ServerProfile,AppViews,ContentView}.swift`
- `ios/teraformingmars2/Info.plist` と `teraformingmars2.xcodeproj/project.pbxproj`
- iOS単体テスト・UIテスト、`scripts/validate_release_toolchain.sh`
- `server/src/session-manager.js`、`server/src/repositories/session-repository.js`、`server/test/retention.test.js`
- `README.md`、`server/README.md`、`.github/workflows/ci.yml`、`.gitignore`
- `docs/{PRIVACY_POLICY,APP_STORE_METADATA,IOS_RELEASE_CHECKLIST,IP_RELEASE_CHECKLIST,IOS_RELEASE_VALIDATION}.md`

## Security / Privacy

Privateトークンのアカウント名は `private-resume-token.<profile UUID>`、サービス名は `red-planet-companion.multiplayer`。KeychainのThisDeviceOnly保護を使います。UserDefaultsには非秘密の再接続メタデータのみを新規保存します。旧トークンの移行成功後に旧キーを消去し、全消去操作では孤立したアカウントも含めサービス全体を消去します。

参照サーバーはSQLiteにゲーム状態・識別情報・重複防止履歴とトークンのSHA-256ハッシュを保存します。保持期限は既定30日、`SESSION_RETENTION_DAYS=0`で無効化でき、接続中セッションは掃除対象外です。外部キー連鎖削除のテストを追加しました。周期タイマーは使用しません。

`PrivacyInfo.xcprivacy` のUserDefaults理由 `CA92.1` と追跡なしの宣言を維持。開発者運営サーバーを導入する場合の収集宣言は所有者による再評価が必要です。

## App Store Readiness

- Bundle ID: `hoshino.redplanetcompanion`。
- About→プライバシー／サポート導線あり。ただし公開URL未確定のため中央定数はexample.comのプレースホルダー。現状のまま提出不可。
- 日本語のローカルネットワーク利用説明と `NSAllowsLocalNetworking` のみのATS例外を維持。許可拒否時の実機確認は未実施。
- 検証環境: Node `v24.17.0`、Xcode `26.6`（17F113）、iOS SDK `26.5`。
- 署名なしiOS Releaseビルド成功。CI自体のGitHub上での実行、署名付きArchive、TestFlightは未実施。

## Tests

以下はリポジトリルートで実行したコマンドです。ログとDerivedDataはgit対象外の `.validation/` に保存しています。

```bash
CI=true npm test -- --watchAll=false
npm run build
(cd server && npm test)
(cd protocol && npm test)
npm exec --no -- tsc --noEmit
bash ios/teraformingmars2/scripts/validate_release_toolchain.sh
xcodebuild -project ios/teraformingmars2/teraformingmars2.xcodeproj \
  -scheme teraformingmars2 \
  -destination 'platform=iOS Simulator,id=DA9DD57A-BD3F-4957-B592-2ABB04A1EC5C' \
  -derivedDataPath .validation/DerivedData -parallel-testing-enabled NO test
xcodebuild -project ios/teraformingmars2/teraformingmars2.xcodeproj \
  -scheme teraformingmars2 \
  -destination 'platform=iOS Simulator,id=84A4F401-8055-472E-888F-4A656A083BE4' \
  -derivedDataPath .validation/iPadDerivedData -parallel-testing-enabled NO test
xcodebuild -project ios/teraformingmars2/teraformingmars2.xcodeproj \
  -scheme teraformingmars2 -configuration Release -destination 'generic/platform=iOS' \
  -derivedDataPath .validation/ReleaseDerivedData CODE_SIGNING_ALLOWED=NO build
node --check server/src/session-manager.js
node --check server/src/repositories/session-repository.js
bash -n ios/teraformingmars2/scripts/validate_release_toolchain.sh
plutil -lint ios/teraformingmars2/Info.plist ios/teraformingmars2/PrivacyInfo.xcprivacy
ruby -e 'require "yaml"; YAML.load_file(".github/workflows/ci.yml"); puts "CI YAML: OK"'
git diff --check
```

| 検証 | 最終結果 |
|---|---|
| Web | 3 suites / 36 tests成功、production build成功、TypeScript成功 |
| Server | 55 tests成功（ローカル待受けのためsandbox外で実行） |
| Protocol | 53 checks成功 |
| iPhone 17 Pro / iOS 26.5 | 単体54 tests、UI7 tests成功 |
| iPad Pro 11-inch (M5) / iOS 26.5 | 最終コードで単体54 tests、UI7 tests成功 |
| iOS Release | BUILD SUCCEEDED |
| Xcode / SDK / 構文 / diff | 成功。ツールチェーン検証はXcode25またはSDK25を拒否し、26/26を受け入れることも確認 |
| npm ci（3プロジェクト） | インストールと外部通信の承認回答待ち。上記Node結果は既存依存関係での検証 |

初回のiOSコンパイル失敗、旧テストの切断回数期待値、UIのキャンセル表示とソロ画面復帰の不具合は修正して再検証しました。初回Serverの13件失敗はsandboxによる127.0.0.1待受け禁止で、権限を得た再実行では55件すべて成功しました。

## Remaining Manual Release Tasks

- 運営者・連絡先を確定してプライバシー／サポートページをHTTPS公開し、中央定数とApp Store Connectへ設定。
- 審査用の稼働サーバーを用意し、レビュー手順を実値で完成させる。
- 新Bundle IDのApp ID・署名・プロビジョニング・アプリレコード、App Privacy、スクリーンショットを確定。
- 実機のLAN許可／拒否、LAN/WSS対戦、VoiceOver、バックグラウンド復帰を確認。
- 署名付きArchive、TestFlight、提出前のIP確認。許諾が必要な素材・名称を使う場合の権利者確認。

## Known Limitations

- 公開URLと審査用サーバーが未確定。App Store提出可能とは判定していません。
- 新Bundle IDは別のアプリ保存領域になるため、旧Bundle IDのUserDefaults・Keychainを自動取得しません。同じ保存領域にある旧形式のみ移行します。
- サーバー保持期限は起動／新規作成時に適用。常時稼働・作成なしでは期限切れデータが次の掃除まで残ります。バックアップとプロキシログは運営者管理です。
- サーバー単体のDDoS対策や接続数制限は追加していません。公開時はプロキシ、TLS、レート制限、ネットワーク制御が必要です。
- 依存関係のクリーンインストール検証は承認が必要です。コミット・pushの状態はGit履歴を参照してください。公開、審査提出は実行していません。


## 2026-12-23 公開情報の更新

過去の検証記録のアプリ名・Bundle ID・URL未確定という記述は、その検証時点のものです。現在の提出情報は `APP_STORE_METADATA.md` と `IOS_RELEASE_CHECKLIST.md` を参照してください。

- アプリ名: Board Keep / Bundle ID: com.pfio.gameboard
- 運営者: PFIO / 連絡先: pfio.jp@gmail.com
- プライバシーポリシー: https://pfboy77.github.io/red-planet-companion-support/privacy.html
- サポート: https://pfboy77.github.io/red-planet-companion-support/
- 上記の公開済みURLをアプリ内リンクへ設定。
- 審査用サーバー、App Store Connect設定、実機・TestFlight等の残作業は未完了。ローカル動作確認用サーバーは審査用公開サーバーとは別。


## 2026-12-23 最新版の再検証

今回のiPhone/iPadテスト、サーバー56 tests、Protocol 61 checks、Releaseビルド、開発用署名付きArchive、6枚のスクリーンショット、配布用書き出しエラーとCI修正は [RELEASE_PREPARATION_2026-12-23.md](RELEASE_PREPARATION_2026-12-23.md) に記録しています。過去のテスト件数や未確認項目と区別してください。
