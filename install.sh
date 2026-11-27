#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
HOME_DIR=${HOME:-}
if [ -z "$HOME_DIR" ]; then
  echo "找不到用户目录（HOME）。" >&2
  exit 1
fi

SRC_PT="$ROOT/plugins/agy-powertools"
SRC_JP="$ROOT/plugins/jason-agy-plus"
DEST_ROOT="$HOME_DIR/.gemini/config/plugins"
DEST_PT="$DEST_ROOT/agy-powertools"
DEST_JP="$DEST_ROOT/jason-agy-plus"

if [ ! -f "$SRC_PT/plugin.json" ] || [ ! -f "$SRC_JP/plugin.json" ]; then
  echo "压缩包不完整，缺少 plugins/agy-powertools 或 plugins/jason-agy-plus。" >&2
  exit 1
fi

mkdir -p "$DEST_ROOT"

copy_plugin() {
  src=$1
  dest=$2
  mkdir -p "$dest"
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete --exclude '.git/' --exclude 'node_modules/' "$src/" "$dest/"
  else
    # Portable fallback: replace destination contents
    rm -rf "$dest"
    mkdir -p "$dest"
    cp -R "$src/." "$dest/"
  fi
}

copy_plugin "$SRC_PT" "$DEST_PT"
copy_plugin "$SRC_JP" "$DEST_JP"
chmod +x "$DEST_PT/install.sh" "$DEST_PT/uninstall.sh" "$DEST_JP/install.sh" "$DEST_JP/uninstall.sh" 2>/dev/null || true

echo "已安装 Jason Agy Suite："
echo "  - Agy Powertools  -> $DEST_PT"
echo "  - Jason Plus      -> $DEST_JP"
echo "请重新打开 Antigravity 后生效。不会改官方安装包。"
echo "本套件已关闭指向官方 Powertools 仓库的应用内自动更新，以免只更新一半。"
