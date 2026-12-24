# Packaging DigiSpark for Google Play Store (Android TWA)

DigiSpark is already a 100% offline-capable Progressive Web App (PWA) with `manifest.webmanifest`, `sw.js` v4, and `192x192` / `512x512` maskable icons hosted at `https://techlessons.lamtoninvestments.com`.

You can wrap it as a lightweight Android App Bundle (`.aab`) for Google Play using Google's official **Bubblewrap CLI** in under 10 minutes:

## 1. Install Bubblewrap CLI (on your dev machine)
```bash
npm install -g @bubblewrap/cli
```

## 2. Initialize the Trusted Web Activity (TWA) project
```bash
mkdir digispark-android-twa && cd digispark-android-twa
bubblewrap init --manifest=https://techlessons.lamtoninvestments.com/manifest.webmanifest
```
Recommended values when prompted:
- **Application ID:** `com.lamtoninvestments.digispark`
- **App Name:** `DigiSpark`
- **Launcher Name:** `DigiSpark`
- **Display Mode:** `standalone`
- **Theme Color:** `#0f766e`

## 3. Build the Signed Play Store Bundle (`.aab`)
```bash
bubblewrap build
```
This outputs `app-release-bundle.aab` ready to upload to Google Play Console!

## 4. Verify Digital Asset Links (Removes the Browser URL Bar)
1. Copy the **SHA-256 certificate fingerprint** from Google Play Console (*Setup → App Integrity → App Signing*).
2. Replace `REPLACE_WITH_YOUR_PLAY_CONSOLE_APP_SIGNING_SHA256_FINGERPRINT` inside `public/.well-known/assetlinks.json` and deploy.
3. Verify it loads at `https://techlessons.lamtoninvestments.com/.well-known/assetlinks.json`.
