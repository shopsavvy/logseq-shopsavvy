#!/bin/bash
set -e

echo "=== logseq-shopsavvy structural tests ==="

PASS=0
FAIL=0

assert_file() {
  if [ -f "$1" ]; then
    echo "  PASS: $1 exists"
    PASS=$((PASS + 1))
  else
    echo "  FAIL: $1 missing"
    FAIL=$((FAIL + 1))
  fi
}

assert_contains() {
  if grep -q "$2" "$1" 2>/dev/null; then
    echo "  PASS: $1 contains '$2'"
    PASS=$((PASS + 1))
  else
    echo "  FAIL: $1 does not contain '$2'"
    FAIL=$((FAIL + 1))
  fi
}

assert_not_contains() {
  if grep -qi "$2" "$1" 2>/dev/null; then
    echo "  FAIL: $1 should not contain '$2'"
    FAIL=$((FAIL + 1))
  else
    echo "  PASS: $1 does not contain '$2'"
    PASS=$((PASS + 1))
  fi
}

echo ""
echo "--- Required files ---"
assert_file "package.json"
assert_file "tsconfig.json"
assert_file "src/index.ts"
assert_file "src/api.ts"
assert_file "README.md"
assert_file "LICENSE"
assert_file ".gitignore"

echo ""
echo "--- package.json ---"
assert_contains "package.json" '"@logseq/libs"'
assert_contains "package.json" '"@shopsavvy/sdk"'
assert_contains "package.json" '"build"'
assert_contains "package.json" '"logseq"'

echo ""
echo "--- src/index.ts ---"
assert_contains "src/index.ts" 'registerSlashCommand'
assert_contains "src/index.ts" 'shopsavvy-search'
assert_contains "src/index.ts" 'shopsavvy-price'
assert_contains "src/index.ts" 'onMacroRendererSlotted'
assert_contains "src/index.ts" 'useSettingsSchema'
assert_contains "src/index.ts" 'apiKey'
assert_contains "src/index.ts" 'logseq.ready'

echo ""
echo "--- src/api.ts ---"
assert_contains "src/api.ts" 'ShopSavvyDataAPI'
assert_contains "src/api.ts" 'searchProducts'
assert_contains "src/api.ts" 'getProductOffers'
assert_contains "src/api.ts" 'getCurrentOffers'

echo ""
echo "--- README.md (no pricing language) ---"
assert_not_contains "README.md" 'credit'
assert_not_contains "README.md" 'pricing'
assert_not_contains "README.md" '\$[0-9]'
assert_not_contains "README.md" 'per month'
assert_not_contains "README.md" 'plan'

echo ""
echo "--- LICENSE ---"
assert_contains "LICENSE" 'MIT License'
assert_contains "LICENSE" 'Monolith Technologies'

echo ""
echo "=== Results: $PASS passed, $FAIL failed ==="
if [ "$FAIL" -gt 0 ]; then
  exit 1
fi
echo "All tests passed!"
