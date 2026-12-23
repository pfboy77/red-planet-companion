# Board Keep support site

- Public site: https://pfboy77.github.io/red-planet-companion-support/
- Privacy policy: https://pfboy77.github.io/red-planet-companion-support/privacy.html
- Publishing repository: https://github.com/pfboy77/red-planet-companion-support
- GitHub Pages source: `master` branch, repository root (`/`); HTTPS enforced.

## Source and publication

`public/` contains the website files. Publish its contents to the root of the dedicated support repository. The app repository itself does not deploy this site.

`docs/PRIVACY_POLICY.md` in the app repository is the policy source. Keep `public/privacy.html` and the legacy local copy `drafts/privacy.html` synchronized with it. Only files from `public/` belong on the public site.

The policy is dated 2026-12-23, names PFIO as operator and Board Keep as the product, and uses pfio.jp@gmail.com for inquiries. It describes optional multiplayer communication, third-party server storage, Keychain deletion, inquiries, and GitHub Pages hosting.

The home page links to the privacy policy and the contact email. `drafts/support.html` is an unpublished older support draft and is not deployed.

## App integration still pending

The iOS app still displays **Game Board** and its privacy/support URL constants still use placeholder URLs. Align the app name with **Board Keep** and configure the public URLs above before release. Publishing the site does not change the app or App Store Connect settings.
