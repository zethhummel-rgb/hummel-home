#!/usr/bin/env bash
# A fresh, hosted macOS runner. No signing identity, Apple team or publishing credentials.
set -euo pipefail
mkdir -p results
xcodebuild -version
# A simulator snapshot from this run must never involve a previous app's session.
test "${GITHUB_ACTIONS:-}" = true && test "${RUNNER_ENVIRONMENT:-}" = github-hosted || {
  echo 'Use a disposable GitHub-hosted simulator for this automation.' >&2; exit 1;
}
device=$(xcrun simctl list devices available -j | node -e '
  const {devices}=JSON.parse(require("node:fs").readFileSync(0,"utf8"));
  const candidates=Object.entries(devices).filter(([key])=>key.includes(".iOS-"))
    .sort(([a],[b])=>b.localeCompare(a,"en",{numeric:true}))
    .flatMap(([, value])=>value.filter(d=>d.isAvailable && d.name.startsWith("iPhone")));
  const phone=candidates.find(d=>/^iPhone \d+$/.test(d.name))??candidates[0];
  if (!phone) throw Error("No iPhone simulator installed");
  console.error("Simulator:",phone.name);
  console.log(phone.udid);
')
xcrun simctl bootstatus "$device" -b
xcodebuild -quiet -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -sdk iphonesimulator -destination "platform=iOS Simulator,id=$device" \
  -derivedDataPath "$PWD/DerivedData" CODE_SIGNING_ALLOWED=NO ONLY_ACTIVE_ARCH=YES build
app="$PWD/DerivedData/Build/Products/Debug-iphonesimulator/App.app"
test "$(plutil -extract CFBundleIdentifier raw -o - "$app/Info.plist")" = ca.hhfamily.test
test ! -f "$app/public/admin.html"
test ! -f "$app/public/sw.js"
xcrun simctl install "$device" "$app"
xcrun simctl launch "$device" ca.hhfamily.test
# Ensure the screen is really showing the app, beyond the default launch screen.
for attempt in {1..5}; do
  sleep 4
  xcrun simctl io "$device" screenshot results/sign-in.png
  if xcrun swift verify-screen.swift results/sign-in.png 'welcome home' 'email address'; then
    echo 'HH TEST sign-in screen visible'
    HH_SIMULATOR_ID="$device" node --test smoke.test.mjs
    xcrun simctl uninstall "$device" ca.hhfamily.test
    xcrun simctl install "$device" "$app"
    echo "HH TEST launched. Simulated sign-in and cross-client shopping checks passed with synthetic data." >> "$GITHUB_STEP_SUMMARY"
    exit 0
  fi
done
echo 'HH TEST sign-in did not appear' >&2
exit 1
