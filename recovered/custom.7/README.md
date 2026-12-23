# custom.7 — recovered assets + patched UI

Source APK: F50 (320247126740) `com.minikano.f50_sms` 4.1.6-custom.7 / 20261221, pulled 2026-12-23.

## What changed vs the device build (this patch)

| Problem | Cause | Fix |
|---|---|---|
| Logo / some icons off-center | `.d-brand span { display:block }` outranks `.d-logo`'s inline-flex; `<svg class="icon">` had no `viewBox` | `apple-ui.css`: `.d-brand .d-logo { display:inline-flex }` · `apple-ui.js`: `ico()` emits `viewBox="0 0 24 24"` |
| Sidebar entries opened legacy dialogs | 13 entries were `data-legacy` → `old(id).click()` → `showModal()` | Every entry is now a route (`#/sms`, `#/at`, `#/clients`, `#/tasks`, `#/wifi`, `#/lan`, `#/apn`, `#/roam`, `#/usb`, `#/ota`, `#/speed`, `#/data`, `#/cellular`). Dialog-backed ones are adopted into the page through `<slot name="ua-legacy">`; pure toggles (data connect / roam) get a status card. Back arrow on every legacy page; closing the panel returns to overview. |

Verified against the live F50 over `adb forward` (login, all 13 routes, desktop + mobile, unmount restores the dialog to its original parent, zero console errors). See `preview/`.

## Files

| File | Status |
|---|---|
| script/apple-ui.js | clean, patched (+ LEGACY_PAGES, mount/unmount, showModal/closeModal override, viewBox) |
| script/mihomo-control.js | clean, as shipped in .7 |
| style/apple-ui.css | clean, patched (+ logo fix, legacy slot, toggle card) |
| style/apple-host.css | clean, patched (+ #ufiLegacyMount embedding + theme vars) |
| index.html | as shipped in .7 (already references apple-host.css / apple-ui.js) |
| script/main.js.obfuscated | as shipped, javascript-obfuscator output |
| script/requests.js.obfuscated | as shipped, javascript-obfuscator output |
| server.mjs / cdp.mjs | verification harness (static server with /api proxy + CDP driver) |

Unchanged vs upstream fork HEAD 9449b88: runtime.js, utils.js, theme.js, charts.js, draglist.js, i18n.js, style.css, lang/*, lib/*.

## Deploying to the device

`staticFileModule.kt` serves only `context.assets`, so the patch needs a new APK:

```bash
# 1. stage assets = device assets with the 4 patched files on top
rm -rf app/src/main/assets && cp -R /tmp/ufi-apk/www2 app/src/main/assets
# 2. skip the npm build (it would re-obfuscate the already-obfuscated main.js/requests.js)
./gradlew assembleDebug -x npmBuild --console=plain
# 3. install — the device APK is signed with a different debug key, so this is a reinstall (loses kano_ZTE_store prefs + the root helper socket; the root daemon itself lives outside the app)
adb install -r app/build/outputs/apk/debug/app-debug.apk || adb uninstall com.minikano.f50_sms && adb install app/build/outputs/apk/debug/app-debug.apk
```

To keep the original signature instead, build from the machine that produced custom.7.
