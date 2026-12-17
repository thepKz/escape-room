#!/usr/bin/env bash
# Gom manifest ảnh mới của các làn, gen ảnh còn thiếu (cần IMG_KEY), rồi chép ảnh mới sang worktree các làn.
cd "$(dirname "$0")/.." || exit 1
for w in ../escape-room-astra ../escape-room-astra2; do
  for f in "$w"/assets-src/manifest.d/*.json; do
    [ -f "$f" ] || continue
    b=$(basename "$f")
    case "$b" in *-extra.json) if ! cmp -s "$f" "assets-src/manifest.d/$b"; then cp "$f" "assets-src/manifest.d/$b"; echo "manifest: $b"; fi ;; esac
  done
done
IMG_CONC=${IMG_CONC:-3} node scripts/gen-image.mjs 2>&1 | tail -5
for w in ../escape-room-astra ../escape-room-astra2; do
  for img in public/img/*; do
    [ -f "$w/$img" ] || cp "$img" "$w/$img"
  done
  # Đưa vào index của làn để lần git merge main sau này không báo "untracked would be overwritten".
  git -C "$w" add public/img >/dev/null 2>&1
done
