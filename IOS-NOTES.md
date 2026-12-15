# سُفرة on iPhone without a paid Apple account

The web app in this repo is the same app that runs on Cloudflare Pages. This folder adds a thin
Capacitor wrapper and a GitHub Actions job that produces an **unsigned** `.ipa`.

## Build it
1. Push this branch, then run the workflow **iOS unsigned ipa** (Actions → Run workflow), or push to
   `ios-capacitor`. It runs on a macOS runner and does everything: `npm install`, builds `www/`,
   `npx cap add ios`, `npx cap sync ios`, adds the camera/photo permission strings, archives with
   `CODE_SIGNING_ALLOWED=NO`, and uploads `sufra-unsigned-ipa`.
2. Download the artifact and unzip it to get `sufra-unsigned.ipa`.

## Sign and install it yourself (free Apple ID)
Use Sideloadly, AltStore or SideStore on a Windows or Linux PC with the phone connected:
- sign in with your Apple ID (a free account is enough), pick the `.ipa`, and let it sign;
- the app installs and runs for **7 days**, then you re-sign the same `.ipa` to keep it;
- on the phone, trust the developer certificate under Settings → General → VPN & Device Management.

The bundle id is `com.sufra.app` (one line in `capacitor.config.json`). Change it before signing if it
clashes with anything in your Apple ID.

## What is different inside the wrapper
- **Offline works by itself.** The app is served from the phone, not the network, so it opens with no
  connection. The service worker does not exist in a WebView; the app already checks for it and hides
  the PWA-only bits.
- **Push notifications do not work.** Web push needs a service worker and a real APNs entitlement,
  neither of which a free-signed app has. The app's push row hides itself.
- **Camera for receipts works**, with the permission strings the workflow adds.
- **Links that open a new window** (the WhatsApp complaint button) may do nothing in the WebView;
  the in-app chat path still works.
- **Sign-in:** use email + password inside the app. A magic link sent by email opens Safari, not the
  app, so it will not sign the app in.
