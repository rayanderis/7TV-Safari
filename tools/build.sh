#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -f Safari/Web/chat.js ]]; then
    echo "Run npm run setup first." >&2
    exit 1
fi
args=()
case "${1:-}" in
  --check) args+=(CODE_SIGNING_ALLOWED=NO DEVELOPMENT_TEAM=LOCALCHECK) ;;
  "")
    team="${TEAM_ID:-}"
    if [[ ! "$team" =~ ^[A-Z0-9]{10}$ ]]; then
      echo "Set TEAM_ID to your Apple team ID or select your team for both targets in Xcode." >&2
      exit 1
    fi
    args+=("DEVELOPMENT_TEAM=$team")
    ;;
  *) echo "Usage: bash tools/build.sh [--check]" >&2; exit 2 ;;
esac
xcodebuild -project "Safari/7TV Safari.xcodeproj" -scheme "7TV Safari" \
  -configuration Release -destination 'platform=macOS' -derivedDataPath "$PWD/build" \
  "${args[@]}" build
if [[ "${1:-}" != --check ]]; then
  codesign --verify --deep --strict "build/Build/Products/Release/7TV Safari.app"
  echo "Copy build/Build/Products/Release/7TV Safari.app to Applications and open it."
fi
