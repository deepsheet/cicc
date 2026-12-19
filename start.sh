#!/usr/bin/env bash
# 一键启动「单词链」应用：自动安装依赖并在浏览器打开本地地址
set -e

cd "$(dirname "$0")"

URL="http://127.0.0.1:5173/"

if ! command -v npm >/dev/null 2>&1; then
  echo "未找到 npm，请先安装 Node.js（https://nodejs.org/）后再运行本脚本。"
  exit 1
fi

# 如果应用已经在运行，直接打开浏览器
if curl -s -o /dev/null --max-time 1 "$URL"; then
  echo "应用已在运行：$URL"
  if command -v open >/dev/null 2>&1; then
    open "$URL"
  fi
  exit 0
fi

if [ ! -d node_modules ]; then
  echo "首次运行，正在安装依赖..."
  npm install
fi

echo "正在启动应用，稍后会自动打开：$URL"
echo "关闭应用：在此终端按 Ctrl + C"
npm run dev -- --host 127.0.0.1 --open
