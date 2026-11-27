#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
HOME_DIR=${HOME:-}
if [ -z "$HOME_DIR" ]; then
  echo "找不到用户目录" >&2
  exit 1
fi
DEST="$HOME_DIR/.gemini/config/plugins/jason-agy-plus"
mkdir -p "$DEST"
# Copy plugin files only; do not touch agy-powertools or Antigravity.app
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete --exclude '.git/' --exclude 'tests/tmp/' "$ROOT/" "$DEST/"
else
  rm -rf "$DEST"
  mkdir -p "$DEST"
  cp -R "$ROOT/." "$DEST/"
fi
chmod +x "$DEST/install.sh" "$DEST/uninstall.sh" 2>/dev/null || true
echo "已安装 Jason Plus 到 $DEST"
echo "请重新打开 Antigravity 后生效。不会改官方安装包，也不影响 Agy Powertools。"
