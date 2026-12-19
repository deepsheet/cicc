#!/usr/bin/env bash
# 一键部署「词串串」到服务器 121.40.238.36:/alidata/www/cicc
# 用法：./deploy.sh （本地测试没问题后执行；会自动构建、上传、重载 Nginx 并做健康检查）
set -euo pipefail

SERVER_USER="root"
SERVER_IP="121.40.238.36"
SERVER_DIR="/alidata/www/cicc"
SITE_URL="http://121.40.238.36:8082/"
SSH_KEY="$HOME/.ssh/id_isheetmarketing"

LOCAL_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$LOCAL_DIR"

SSH_OPTS=(-o BatchMode=yes -o ConnectTimeout=10 -o StrictHostKeyChecking=no)
if [ -f "$SSH_KEY" ]; then
  SSH_OPTS+=(-i "$SSH_KEY")
fi

echo "==> 1/4 构建项目"
npm run build

echo "==> 2/4 检查服务器连通性"
ssh "${SSH_OPTS[@]}" "${SERVER_USER}@${SERVER_IP}" "mkdir -p ${SERVER_DIR}"

echo "==> 3/4 上传构建产物到 ${SERVER_DIR}"
rsync -az --delete -e "ssh ${SSH_OPTS[*]}" dist/ "${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/"

echo "==> 4/4 配置 Nginx 并重载"
ssh "${SSH_OPTS[@]}" "${SERVER_USER}@${SERVER_IP}" 'bash -s' <<'REMOTE'
set -e
chown -R root:root /alidata/www/cicc
chmod -R a+rX /alidata/www/cicc

VHOST=/usr/local/nginx/conf/vhost/vhost_cicc.conf
if [ ! -f "$VHOST" ]; then
  cat > "$VHOST" <<'EOF'
# 词串串（cicc）- IP + 8082 直接访问
server {
    listen 8082;
    server_name _;

    root /alidata/www/cicc;
    index index.html;

    access_log /var/log/nginx/cicc_access.log;
    error_log /var/log/nginx/cicc_error.log;

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, max-age=2592000, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF
fi

/usr/local/nginx/sbin/nginx -t -c /usr/local/nginx/conf/nginx.conf
/usr/local/nginx/sbin/nginx -s reload
REMOTE

echo "==> 健康检查 ${SITE_URL}"
for _ in 1 2 3 4 5; do
  code="$(curl -s -o /dev/null -m 8 -w '%{http_code}' "$SITE_URL" || true)"
  if [ "$code" = "200" ]; then
    echo "✅ 部署成功：${SITE_URL}"
    exit 0
  fi
  sleep 1
done

echo "❌ 部署完成但健康检查失败（HTTP ${code:-无响应}），请检查服务器 Nginx。" >&2
exit 1
