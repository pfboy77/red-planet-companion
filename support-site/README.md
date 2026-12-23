# Game Board iOS support site

Repository: https://github.com/pfboy77/red-planet-companion-support
Site: https://pfboy77.github.io/red-planet-companion-support/

GitHub Pages publishes the remote repository's `master` branch, `/` directory.
The account created `master` as its default branch; this is intentional.
HTTPS enforcement is enabled. No custom domain is configured.

## Contents

- `public/`: preparation page, shared CSS and `.nojekyll`. Only these files were uploaded to the dedicated repository root.
- `drafts/`: unpublished privacy and support page drafts. Do not upload until the owner, contact information, publication date and support-data retention policy are finalized.

The app developer does not provide multiplayer servers; users supply them.
The existing Web client and iOS URL constants have not been changed.

## Completion after owner details are supplied

1. Finalize both drafts, including contact details and retention/deletion handling for support inquiries.
2. Remove draft notices and replace the draft CSS path with `./style.css`.
3. Update the home page with links to `./privacy.html` and `./support.html`; review whether to remove `noindex`.
4. Review and publish the finalized pages to the dedicated repository.
5. Verify both HTTPS URLs without authentication and from the iOS app.
6. Update `AppInformation` URL constants and App Store metadata only after the final pages are live.

No app source or draft contact placeholders are uploaded to the public repository.

## Name update (2026-12-21)

Local HTML now uses `Game Board`. This name update has not been republished to GitHub Pages. Repository and site URL remain unchanged.
