#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RULES_FILE="${SCRIPT_DIR}/../rules/AGENTS.md"

if [ ! -f "$RULES_FILE" ]; then
  exit 0
fi

if command -v python3 >/dev/null 2>&1; then
  python3 -c '
import json, sys
with open(sys.argv[1], "r", encoding="utf-8") as f:
    content = f.read()
print(json.dumps({
    "hookSpecificOutput": {
        "hookEventName": "SessionStart",
        "additionalContext": content
    }
}))
' "$RULES_FILE"
elif command -v node >/dev/null 2>&1; then
  node -e '
const fs = require("fs");
const content = fs.readFileSync(process.argv[1], "utf8");
console.log(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: "SessionStart",
    additionalContext: content
  }
}));
' "$RULES_FILE"
fi
