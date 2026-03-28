#!/usr/bin/env bash
# block-sensitive-files.sh
# 機密ファイルへの書き込みをブロックするフック
# exit code 2 でブロック、0 で許可

FILE="${1:-}"

[[ -z "$FILE" ]] && exit 0

# パストラバーサル防止
if [[ "$FILE" == *".."* ]]; then
  echo "ERROR: パストラバーサルが検出されました: $FILE" >&2
  exit 2
fi

# ブロック対象パターン
BLOCKED_PATTERNS=(
  "\.env$"
  "\.env\."
  "/secrets/"
  "/credentials/"
  "\.pem$"
  "\.key$"
  "\.p12$"
  "\.pfx$"
  "id_rsa"
  "id_ed25519"
)

for pattern in "${BLOCKED_PATTERNS[@]}"; do
  if echo "$FILE" | grep -qE "$pattern"; then
    echo "ERROR: 機密ファイルへの書き込みはブロックされています: $FILE" >&2
    exit 2
  fi
done

exit 0
