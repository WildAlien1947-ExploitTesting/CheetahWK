# CheetahWK desktop

## Run it
    npm install
    npm start

## Build installers
    npm run dist:mac    # on a Mac  -> dist/CheetahWK-0.1.0-arm64.dmg and -x64.dmg
    npm run dist:win    # on Windows -> dist/CheetahWK Setup 0.1.0.exe

Or push this folder to GitHub and run the "Build CheetahWK" workflow: it builds both on cloud machines.

## Icons (optional but recommended)
Put build/icon.icns (Mac) and build/icon.ico (Windows, 256x256) in ./build. A 1024x1024 build/icon.png also works for both.

## Signing
Unsigned apps work but show warnings (macOS Gatekeeper, Windows SmartScreen).
- Mac: Apple Developer account ($99/yr). Set CSC_LINK / CSC_KEY_PASSWORD, plus APPLE_ID, APPLE_APP_SPECIFIC_PASSWORD, APPLE_TEAM_ID for notarization.
- Windows: a code-signing certificate. Set CSC_LINK / CSC_KEY_PASSWORD.
Unsigned Mac test builds: right-click the app, then Open.
