import test from 'node:test';
import assert from 'node:assert/strict';
import { budget, limit } from '../scripts/budget.mjs';

test('Ngân sách bản dựng mới: mỗi game tối đa 90 KB JS gzip, gồm cả mô-đun dùng chung và tải động', async () => {
  const rows = await budget();
  assert.equal(rows.length,5);
  for (const { name, js, bytes } of rows) {
    assert.ok(js > 0 && js <= limit, `${name}: ${js} / ${limit} B`);
    assert.ok(bytes > 0, `${name}: thiếu ảnh`);
  }
});
