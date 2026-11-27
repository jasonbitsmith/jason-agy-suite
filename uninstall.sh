#!/bin/sh
set -eu
HOME_DIR=${HOME:-}
DEST_ROOT="$HOME_DIR/.gemini/config/plugins"
DEST_PT="$DEST_ROOT/agy-powertools"
DEST_JP="$DEST_ROOT/jason-agy-plus"
DATA_JP="$HOME_DIR/.gemini/antigravity/plugin_data/jason-agy-plus"
SOURCE="$HOME_DIR/jason-agy-suite"
KEEP_POWERTOOLS=0
PURGE_SOURCE=0

for arg in "$@"; do
  case "$arg" in
    --keep-powertools) KEEP_POWERTOOLS=1 ;;
    --purge-source) PURGE_SOURCE=1 ;;
    *)
      echo "未知参数：$arg" >&2
      echo "用法：sh uninstall.sh [--keep-powertools] [--purge-source]" >&2
      exit 1
      ;;
  esac
done

rm -rf "$DEST_JP"
rm -rf "$DATA_JP"
echo "已移除 Jason Plus 及其设置。"

if [ "$KEEP_POWERTOOLS" -eq 1 ]; then
  echo "已保留 Agy Powertools（$DEST_PT）。"
  echo "注意：这一份仍是套件版（已关闭官方仓库自动更新）。若要换回官方原版，请到 https://github.com/WhiteBr1ck/agy-powertools 重新安装。"
else
  rm -rf "$DEST_PT"
  echo "已移除套件自带的 Agy Powertools。"
  echo "个人 Powertools 设置默认留在 ~/.gemini/antigravity/plugin_data/agy-powertools/。"
fi

if [ "$PURGE_SOURCE" -eq 1 ]; then
  case "$SOURCE" in
    */jason-agy-suite)
      rm -rf "$SOURCE"
      echo "已删除 $SOURCE"
      ;;
    *)
      echo "源码路径不符合预期，已跳过删除源码。" >&2
      ;;
  esac
else
  echo "源码如在 $SOURCE，需要一起删除时请再加：--purge-source"
fi

echo "重新打开 Antigravity 后生效。官方客户端安装包没有被修改。"
