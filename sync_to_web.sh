#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
echo "1/3 · Đang đọc kho Obsidian của Codex (read-only)..."
python3 scripts/sync_vault.py

echo "2/3 · Kiểm tra thay đổi..."
if git status --porcelain data/ | grep -q .; then
  git add data/vault.json data/docs.json
  MSG="Đồng bộ tự động từ Obsidian ($(date '+%d/%m/%Y %H:%M'))"
  git commit -m "$MSG"
  echo "3/3 · Đang đẩy lên GitHub Pages..."
  git push
  echo "Xong! Trang web sẽ tự cập nhật sau ~30 giây."
else
  echo "Không có thay đổi mới nào trong kho Obsidian."
fi

