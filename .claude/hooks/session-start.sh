#!/usr/bin/env bash
# session-start.sh
# セッション開始時にプロジェクトの状態を表示するフック

echo "=== セッション開始 $(date '+%Y-%m-%d %H:%M') ==="

# Gitの状態確認
if git rev-parse --is-inside-work-tree &>/dev/null; then
  BRANCH=$(git branch --show-current 2>/dev/null || echo "不明")
  echo "ブランチ: $BRANCH"

  CHANGED=$(git status --short 2>/dev/null | wc -l | tr -d ' ')
  if [[ "$CHANGED" -gt 0 ]]; then
    echo "未コミットの変更: ${CHANGED}件"
    git status --short 2>/dev/null | head -10
  else
    echo "作業ツリー: クリーン"
  fi

  LAST_COMMIT=$(git log --oneline -1 2>/dev/null || echo "コミットなし")
  echo "最新コミット: $LAST_COMMIT"
fi

echo "======================================="

exit 0
