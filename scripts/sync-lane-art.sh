#!/usr/bin/env bash
# Gom manifest ảnh mới của các làn, gen ảnh còn thiếu (cần IMG_KEY), rồi chép ảnh mới sang worktree các làn.
cd "$(dirname "$0")/.." || exit 1
# Mỗi làn chỉ sở hữu manifest của mình: lane1-extra từ làn 1, lane2-extra từ làn 2.
for pair in "../escape-room-astra:lane1-extra.json" "../escape-room-astra2:lane2-extra.json"; do
  w=${pair%%:*}; b=${pair##*:}
  f="$w/assets-src/manifest.d/$b"
  if [ -f "$f" ] && ! cmp -s "$f" "assets-src/manifest.d/$b"; then cp "$f" "assets-src/manifest.d/$b"; echo "manifest: $b"; fi
done
IMG_CONC=${IMG_CONC:-3} node scripts/gen-image.mjs 2>&1 | tail -5
for w in ../escape-room-astra ../escape-room-astra2; do
  for img in public/img/*; do
    [ -f "$w/$img" ] || cp "$img" "$w/$img"
  done
  # Đưa vào index của làn để lần git merge main sau này không báo "untracked would be overwritten".
  git -C "$w" add public/img >/dev/null 2>&1
done
