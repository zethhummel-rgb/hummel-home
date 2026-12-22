# HH TEST on iPhone

## Device archive check

On `ios/testflight-preflight`, a push runs the iPhone device workflow instead of the simulator workflow. The hosted Mac builds a Release archive for iOS with signing disabled. It checks the opaque 1024 px icon, arm64 executable, app identity and local web assets. No Apple credentials, private keys or household data are provided to this job. It neither saves nor uploads the archive.

This check cannot install the app. Before a private TestFlight trial, confirm the Apple membership and team, register the explicit TEST identifier and create the matching app record. Use a separately authorized signing process. Do not commit signing materials to the repository. Reserve a different identifier for the live app.

## First private TestFlight installation

Use `ca.hhfamily.test` for the iOS record, with the proposed name **HH Family TEST**, primary language English (Canada), and SKU `HH-IOS-TEST`. Confirm the identifier and check for an existing record before creating one. The installed label remains **HH Test**. Start at version 1.0 build 1 if Apple has no earlier build for that version.

`TestFlightInternal.plist` limits a signed export to internal testing. The device workflow validates the file and the available Xcode options. It does not run the upload. Before using the plist for a signed build, confirm the team and build number, verify the TEST bundle, and check that no other internal group automatically receives this app. Add only the account holder to the first internal group. Leave external testing and App Store distribution off.

On the iPhone, open the TestFlight invitation and install **HH Test**. Keep the existing Home Screen app. Look for the yellow TEST banner, sign in with an HH TEST account, and check off a sample grocery. Confirm the change at [HH TEST](https://test.hhfamily.ca/), undo it there and verify it on the iPhone.

## Simulator check

This is the simulator prototype for the HH member app. It uses the regular React screens in a Capacitor container. The app identifier is `ca.hhfamily.test`. No Apple signing keys or HH user credentials are required.

## Boundaries

- Work on `ios/phase-1-simulator` in `zethhummel-rgb/hummel-home`. A push there triggers the simulator workflow. It has read-only repository access and no deploy step. Do not merge just to run the check. A merge to main would also trigger the existing web pipeline.
- `build-web.mjs` ignores local environment files and selects HH TEST explicitly. It rejects conflicting settings. The iOS entry checks the project again before opening HH. The package omits Admin, the browser cache worker and the website entry points. Website links open on the TEST domain.
- The app ships its screens with the binary. The shopping list still uses the existing account-specific store, write locks, membership checks, retry queue and conflict handling. Only the bundled target skips preparing a browser cache.
- Xcode, signing and App Store publication are separate. The simulator build is unsigned and cannot be installed on a physical iPhone. The generated `ios/` folder is disposable. Keep customizations in versioned inputs until the app needs native project files under source control.

## Reproduce from a clean checkout

Use Node 24. From the repository root, set `VITE_APP_ENV` to `test` in the current process for the regular web build. In PowerShell run `$env:VITE_APP_ENV='test'`. In a POSIX shell run `export VITE_APP_ENV=test`.

```sh
npm ci --ignore-scripts
npm ci --prefix mobile/ios-test --ignore-scripts
npm run test:staging
node scripts/check-offline-shopping.mjs
node node_modules/typescript/bin/tsc --project mobile/ios-test/tsconfig.json
npm run build
cd mobile/ios-test
npm run prepare:ios
node node_modules/playwright/cli.js install webkit
npm test
```

After the first generation use `npm run sync` to update the existing project. If a shell has no Xcode, local WebKit tests can also run after `npm run web`. They do not prove a native launch.

## What the Mac checks

1. Compile the unsigned app and boot an iPhone simulator. Install the clean app and use Apple Vision to read the sign-in screenshot.
2. Make a temporary copy under DerivedData for the shopping test. Only this copy gets a test driver. Sign in through the forms with a synthetic identity. The second client opens the regular HH TEST web build in a separate browser.
3. Check off milk on the phone. Refresh the browser with a focus event and confirm the item under Picked up. Put the item back in the browser and verify that the phone sees it. Exactly two writes must reach the temporary in-memory service. The local WebKit test separately checks offline replay.
4. Review the screenshots in the `hh-test-iphone` workflow artifact. Artifacts are public for this repository and expire after five days. Never put real sessions, household records, personal data or keys in these checks.

The fixture tests the two clients and their shopping requests. It does not establish that a real Supabase session, Realtime, calendar callbacks or push delivery work on iOS. Test those privately on a signed build with a dedicated TEST account before a member trial. Do not use production sign-ins.
