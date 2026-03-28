#!/usr/bin/env bash
# post-edit-lint.sh
# ファイル編集後に自動でlintを実行するフック

FILE="${1:-}"

# ファイルが指定されていない場合はスキップ
[[ -z "$FILE" ]] && exit 0

# ファイルが存在しない場合はスキップ
[[ ! -f "$FILE" ]] && exit 0

EXT="${FILE##*.}"

case "$EXT" in
  js|jsx|ts|tsx)
    if command -v npx &>/dev/null && [[ -f "package.json" ]]; then
      npx eslint "$FILE" --max-warnings=0 2>&1 || true
    fi
    ;;
  py)
    if command -v ruff &>/dev/null; then
      ruff check "$FILE" 2>&1 || true
    elif command -v flake8 &>/dev/null; then
      flake8 "$FILE" 2>&1 || true
    fi
    ;;
  sh)
    if command -v shellcheck &>/dev/null; then
      shellcheck "$FILE" 2>&1 || true
    fi
    ;;
esac

exit 0
