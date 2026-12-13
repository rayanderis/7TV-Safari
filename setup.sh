#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
for program in xcodebuild python3 node npm; do
    if ! command -v "$program" >/dev/null; then
        echo "Missing $program. See README.md for prerequisites." >&2
        exit 1
    fi
done
xcodebuild -version >/dev/null
node -e 'if(parseInt(process.versions.node)<20)throw Error("Node.js 20 or newer required")'
npm install --ignore-scripts --no-audit --no-fund
python3 tools/prepare.py "$@"
npm test
open "Safari/7TV Safari.xcodeproj"
