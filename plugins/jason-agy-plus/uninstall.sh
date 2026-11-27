#!/bin/sh
set -eu
HOME_DIR=${HOME:-}
PLUGIN="$HOME_DIR/.gemini/config/plugins/jason-agy-plus"
DATA="$HOME_DIR/.gemini/antigravity/plugin_data/jason-agy-plus"
SOURCE="$HOME_DIR/jason-agy-plus"

rm -rf "$PLUGIN"
rm -rf "$DATA"

if [ "${1:-}" = "--purge-source" ]; then
  case "$SOURCE" in
    */jason-agy-plus)
      rm -rf "$SOURCE"
      echo "已删除插件、设置和 $SOURCE"
      ;;
    *)
      echo "源码路径不符合预期，已跳过" >&2
      ;;
  esac
else
  echo "已卸载 Jason Plus 插件和个人设置。"
  echo "源码还在 $SOURCE，如要一起删掉请再运行：sh uninstall.sh --purge-source"
fi
echo "Agy Powertools 和官方 Antigravity 都没有改动。重新打开 Antigravity 后界面就会恢复。"
