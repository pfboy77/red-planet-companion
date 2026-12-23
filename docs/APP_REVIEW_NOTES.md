# Board Keep — App Review notes

Bundle ID: `com.pfio.gameboard` / version: `1.0.0` / build: `1`

This document prepares the review instructions. The publicly reachable multiplayer endpoint and reviewer contact details still need to be supplied before submission. Do not submit unfinished placeholders as access details.

## Suggested reviewer notes

Board Keep is an unofficial companion for recording board-game resources, production, and Terraform Rating (TR). No app account or sign-in is required. Solo mode works offline. The app does not provide a multiplayer hosting service: users register their own compatible server.

### Solo mode

1. Launch the app and tap “ソロモードを開始” (Start solo mode).
2. Enter a positive number in a resource's input field and tap + or − to change its amount. Subtraction cannot reduce the amount below zero.
3. Use the production stepper to change production. Production may exceed 20. Its minimum is −5 for MC and 0 for other resources.
4. Change TR using the TR buttons, then tap “産出” (Production). Existing energy transfers to heat, production is added, and MC also receives TR. Amounts remain non-negative.
5. Check Undo and Redo. Return to Home, start solo again, or relaunch to confirm saved progress.
6. Home → “アプリ情報” (App information) opens the app version, privacy policy, support link, license, and local-data deletion. Deletion asks for confirmation.

### Multiplayer

1. On two devices, Home → “サーバーを管理” (Manage servers) → Add. Enter the same compatible server's display name and WebSocket URL, save, and select it.
2. On the first device, enter a display name, select “フレンド” (Friends) or “プライベート” (Private), and create a room.
3. On the second device, enter its display name plus the Session ID and Join code from the first device, and join.
4. Change a resource, production, or TR. The other player's screen displays the updated state.
5. Disconnect and reconnect to the saved room. Private-room authentication is issued by the server and stored by the app; there is no password to type.
6. Leave the room. Local data deletion and forgetting offline connection information do not delete a remote server's data.

Friends rooms require no app account or additional password. The reference server does not require arbitrary HTTP authentication; the current app has no UI for entering proxy HTTP authentication credentials.

Privacy: https://pfboy77.github.io/red-planet-companion-support/privacy.html
Support: https://pfboy77.github.io/red-planet-companion-support/
Support email: pfio.jp@gmail.com

## Multiplayer access to complete before submission

| Item | Status |
|---|---|
| Review-server display name | Owner to supply |
| Public `wss://` endpoint reachable throughout review | Not provisioned |
| Server operator and retention policy | Confirm for the review deployment |
| Reviewer contact name and phone | Owner to supply in App Store Connect |

A temporary server at `ws://192.168.10.117:8080/ws` was used for the owner's LAN smoke test. This private address is not reachable by App Review and must not be supplied as a public review endpoint. If PFIO hosts a review server, update the policy's current statement that PFIO does not provide servers and reassess the actual App Privacy answers before submission.

## Reproducing with the public reference server

Source: https://github.com/pfboy77/red-planet-companion/tree/main/server

On a trusted test computer with Node.js and npm installed:

```bash
cd server
npm ci
SERVER_NAME="Board Keep Review" npm start
```

The default listener is port 8080. Register `ws://localhost:8080/ws` from the same Mac's simulator, or `ws://<host-LAN-IP>:8080/ws` from devices on the same trusted LAN. Grant iOS local-network permission. These steps are for local reproduction; a public endpoint needs TLS (`wss://`), a reverse proxy and appropriate network limits. See `server/README.md` for deployment and retention settings.

## Owner-only final steps

- Select the App Store Connect app record for `com.pfio.gameboard` under the correct provider/team.
- Enter actual reviewer contact details and confirm the review endpoint is reachable from outside the LAN.
- Confirm App Privacy, age rating, content rights, distribution territories, price, and export-compliance answers against actual operations.
- Upload the final signed build to TestFlight, test on a physical device, and select the build in App Store Connect.
