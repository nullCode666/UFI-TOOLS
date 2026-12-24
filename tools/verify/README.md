# tools/verify

CDP-driven checks against the live F50 (or any build served locally).

```bash
adb forward tcp:2333 tcp:2333                      # device API over USB
node server.mjs ../../src/main/assets 8766 &       # static files + /api → 127.0.0.1:2333
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --remote-debugging-port=9333 --window-size=1440,900 --user-data-dir=/tmp/prof about:blank &
node audit.mjs 9333 http://127.0.0.1:8766/ out/   # 26-item interaction audit (keyboard/pointer/touch/scroll/state/theme/a11y/responsive)
```

`audit.mjs` logs in with the factory password `admin` via the light-DOM form, then drives real
`Input.dispatch*` events. Nothing destructive runs: the double-submit check stubs the legacy button's
`click`. Results land in `out/report.json`; the committed copy is `docs/audit-report.json`.

`server.mjs <root> <port>` is zero-dependency (Node 22 `http`). Point `<root>` at `app/src/main/assets`
to test the exact APK payload, or at `app/frontEnd/public` to test sources.
