#!/usr/bin/env bash
# Install the built APK onto the F50 over the LAN — no USB/adb needed.
#
# Requirements
#   - Mac and F50 on the same Wi-Fi (F50 default 192.168.0.1)
#   - UFI-TOOLS already on the device with 高级功能 enabled (root socket alive)
#   - app/build/outputs/apk/debug/app-debug.apk built
#
# Usage:  tools/install-lan.sh [device_ip] [apk_path]
set -euo pipefail
DEVICE_IP="${1:-192.168.0.1}"
APK="${2:-$(cd "$(dirname "$0")/.." && pwd)/app/build/outputs/apk/debug/app-debug.apk}"
# pick the Mac address on the same interface that routes to the device (VPN/ethernet must not win)
IFACE="$(route -n get "$DEVICE_IP" 2>/dev/null | awk '/interface:/{print $2}')"
MY_IP="$(ipconfig getifaddr "${IFACE:-en0}" 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || ifconfig | awk '/inet /&&!/127.0.0.1/{print $2;exit}')"
PORT=8777

[ -f "$APK" ] || { echo "APK not found: $APK  (run ./gradlew assembleDebug first)"; exit 1; }
echo "device=$DEVICE_IP  host=$MY_IP:$PORT  apk=$APK ($(du -h "$APK" | cut -f1))"

echo "→ checking device"
VER_NOW=$(curl -s -m 5 "http://$DEVICE_IP:2333/api/version_info" 2>/dev/null | grep -oE '"app_ver": *"[^"]+"' | cut -d'"' -f4 || true)
[ -n "$VER_NOW" ] || { echo "device unreachable at $DEVICE_IP:2333 — same Wi-Fi? F50 powered on?"; exit 1; }
echo "  device is running $VER_NOW"
echo "→ checking root helper"
ROOT_OK=$(curl -s -m 8 -X POST "http://$DEVICE_IP:2333/api/root_shell" -H 'Content-Type: application/json' \
  -d '{"command":"id","timeout":5000}' 2>/dev/null | grep -c 'uid=0' || true)
[ "$ROOT_OK" = "1" ] || { echo "root helper not available — open 高级功能 in the Web UI first (http://$DEVICE_IP:2333)"; exit 1; }

echo "→ serving APK on http://$MY_IP:$PORT/"
(cd "$(dirname "$APK")" && python3 -m http.server "$PORT" --bind 0.0.0.0 >/dev/null 2>&1 &)
SRV=$!; trap 'kill $SRV 2>/dev/null || true' EXIT; sleep 1

echo "→ device downloads + pm install (the app restarts itself; the connection dropping is expected)"
curl -s -m 120 -X POST "http://$DEVICE_IP:2333/api/root_shell" -H 'Content-Type: application/json' \
  -d "{\"command\":\"/data/data/com.minikano.f50_sms/files/curl -s -o /data/local/tmp/ufi_new.apk http://$MY_IP:$PORT/$(basename "$APK") && pm install -r -g /data/local/tmp/ufi_new.apk && rm -f /data/local/tmp/ufi_new.apk\",\"timeout\":100000}" >/dev/null || true

echo "→ waiting for the new build"
for i in $(seq 1 12); do
  sleep 4
  VER=$(curl -s -m 3 "http://$DEVICE_IP:2333/api/version_info" 2>/dev/null | grep -oE '"app_ver": *"[^"]+"' | cut -d'"' -f4 || true)
  if [ -n "$VER" ]; then echo "✓ device is running $VER  →  http://$DEVICE_IP:2333"; exit 0; fi
done
echo "device did not come back in 48s — check the Web UI manually"; exit 1
