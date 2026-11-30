#!/usr/bin/env bash
# 重新生成 Windows 绿色包（在 Linux / macOS 上执行，产物默认输出到脚本所在目录的上级工作目录）
# 产物：chat-shell-win-x64.zip
set -euo pipefail

ELECTRON_VERSION="45.5.0"
MIRROR="https://npmmirror.com/mirrors/electron"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_DIR="$(cd "$APP_DIR/.." && pwd)"
WORK="$(mktemp -d /tmp/chat-shell-build.XXXXXX)"

echo "== 下载 Electron win32-x64 ${ELECTRON_VERSION} =="
curl -fL --retry 3 -o "$WORK/electron-win.zip" \
  "${MIRROR}/${ELECTRON_VERSION}/electron-v${ELECTRON_VERSION}-win32-x64.zip"

echo "== 解压并组装 resources/app =="
unzip -q "$WORK/electron-win.zip" -d "$WORK/unpacked"
mkdir -p "$WORK/unpacked/resources/app"
cp "$APP_DIR"/main.js "$APP_DIR"/preload.js "$APP_DIR"/index.html \
   "$APP_DIR"/renderer.js "$APP_DIR"/styles.css \
   "$APP_DIR"/config.json "$APP_DIR"/package.json \
   "$WORK/unpacked/resources/app/"
mv "$WORK/unpacked/electron.exe" "$WORK/unpacked/chat-shell.exe"

cat > "$WORK/unpacked/README-Windows.txt" <<'EOF'
Chat Shell - Windows 绿色版
============================

解压后双击 chat-shell.exe 即可使用，无需安装 Node / Electron。

加 / 改模型：编辑 resources/app/config.json，保存后重启程序。

仅自用，请勿分发。
EOF

echo "== 打包 =="
rm -f "$OUT_DIR/chat-shell-win-x64.zip"
( cd "$WORK/unpacked" && zip -q -r "$OUT_DIR/chat-shell-win-x64.zip" . )

rm -rf "$WORK"
echo "== 完成：$OUT_DIR/chat-shell-win-x64.zip =="
ls -lh "$OUT_DIR/chat-shell-win-x64.zip"
