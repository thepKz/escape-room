import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const board = read('data/game1/board.json');
const dossier = read('data/game1/case.json');
const parts = 'assets-src/manifest.d/';
const manifests = ['assets-src/manifest.json', ...readdirSync(new URL(parts, root))
  .filter(file => file.endsWith('.json')).map(file => parts + file)];
const images = new Map(manifests.flatMap(file => read(file).images.map(image => [image.id, image.out])));
const used = new Set();

function checkImage(id) {
  assert(images.has(id), `Thiếu ảnh trong manifest: ${id}`);
  assert(existsSync(new URL(`public/img/${images.get(id)}`, root)), `Chưa có ảnh nền: ${id}`);
  used.add(id);
}

function corners(doc) {
  const angle = doc.rotation * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const halfWidth = doc.w / 2, halfHeight = doc.h / 2;
  return [[-halfWidth, -halfHeight], [halfWidth, -halfHeight], [halfWidth, halfHeight], [-halfWidth, halfHeight]]
    .map(([dx, dy]) => [doc.x + halfWidth + dx * cos - dy * sin, doc.y + halfHeight + dx * sin + dy * cos]);
}

function side(start, end, point) {
  return (end[0] - start[0]) * (point[1] - start[1]) - (end[1] - start[1]) * (point[0] - start[0]);
}

function intersectionArea(polygon, bounds) {
  for (const [index, end] of bounds.entries()) {
    const start = bounds.at(index - 1);
    const clipped = [];
    for (const [step, point] of polygon.entries()) {
      const prev = polygon.at(step - 1);
      const from = side(start, end, prev), to = side(start, end, point);
      if ((from >= 0) !== (to >= 0)) {
        const ratio = from / (from - to);
        clipped.push(prev.map((value, axis) => value + ratio * (point[axis] - value)));
      }
      if (to >= 0) clipped.push(point);
    }
    polygon = clipped;
  }
  return Math.abs(polygon.reduce((sum, point, index) => sum + side([0, 0], polygon.at(index - 1), point), 0)) / 2;
}

const { documents, waterTrail, intentionalOverlaps } = board;
assert.deepEqual([board.width, board.height], [3200, 2000]);
assert.equal(documents.length, 14);
assert.deepEqual(documents.map(doc => doc.id).sort(), dossier.documents.map(doc => doc.id).sort());
assert.equal(new Set(documents.map(doc => doc.z)).size, documents.length, 'Trùng lớp giấy');
checkImage(board.imageId);
assert.deepEqual(board.watch.map(person => person.name).sort(), [...dossier.people].sort());
assert.equal(new Set(board.watch.map(person => person.portrait)).size, 6);
for (const [index, person] of board.watch.entries()) {
  const record = dossier.documents.find(doc => doc.id === person.doc);
  assert(record.author.startsWith(person.name), person.name);
  assert.equal(record.type, index < 5 ? 'Lời khai' : 'Sổ nhật ký đèn');
  checkImage(person.portrait);
  if (index === 5) {
    assert.equal(person.name, 'Tạ Quang Minh');
    assert.equal(person.portrait, 'g1-portrait-missing');
    checkImage(person.archive);
  } else assert(!person.archive);
}
const shapes = new Map();
for (const doc of documents) {
  const { id, faces } = doc;
  assert([doc.x, doc.y, doc.w, doc.h, doc.rotation].every(Number.isFinite), id);
  assert(doc.w > 0 && doc.h > 0 && Math.abs(doc.rotation) <= 7 && Number.isInteger(doc.z), id);
  const shape = corners(doc);
  for (const [left, top] of shape) {
    assert(left >= 0 && left <= board.width && top >= 0 && top <= board.height, `${id} ra ngoài bàn`);
  }
  shapes.set(id, shape);
  assert.equal(faces[0]?.id, 'front', id);
  assert.equal(new Set(faces.map(face => face.id)).size, faces.length, `Trùng mặt: ${id}`);
  for (const face of faces) {
    assert(face.id && face.label.trim() && Array.isArray(face.pointIds), id);
    checkImage(face.imageId);
    for (const print of face.prints ?? []) {
      assert(print.alt.trim(), `Thiếu mô tả ảnh ${id}`);
      checkImage(print.imageId);
    }
  }
  const source = dossier.documents.find(item => item.id === id);
  assert.deepEqual(faces.flatMap(face => face.pointIds).sort(), source.points.map(point => point.id).sort(),
    `${id}: mỗi điểm phải nằm trên đúng một mặt của tài liệu`);
}

assert.deepEqual(waterTrail.map(segment => segment.id), dossier.openingDocuments);
for (const [index, { id, path }] of waterTrail.entries()) {
  const shape = shapes.get(id);
  assert(path.length >= 2, id);
  if (index) assert.deepEqual(path[0], waterTrail[index - 1].path.at(-1), `Vệt nước bị đứt tại ${id}`);
  for (const point of path) {
    assert(shape.every((end, edge) => side(shape.at(edge - 1), end, point) >= 0), `Vệt nước lệch khỏi ${id}`);
  }
}

const layers = [...documents].sort((first, second) => first.z - second.z);
const overlaps = [];
let exceptions = 0;
for (const [index, upper] of layers.entries()) {
  for (const lower of layers.slice(0, index)) {
    const area = intersectionArea(shapes.get(upper.id), shapes.get(lower.id));
    const share = area / Math.min(lower.w * lower.h, upper.w * upper.h);
    if (share <= 0) continue;
    const label = `${upper.id}/${lower.id} ${(100 * share).toFixed(2)}%`;
    overlaps.push(label);
    if (share > 0.15 + 1e-10) {
      const entry = intentionalOverlaps.find(pair => pair.above === upper.id && pair.below === lower.id);
      assert(entry?.reason.trim(), `Chồng quá 15% mà không nêu lý do: ${label}`);
      exceptions++;
    }
  }
}
assert.equal(exceptions, intentionalOverlaps.length, 'Ngoại lệ chồng giấy sai hoặc không cần thiết');
const faces = documents.flatMap(doc => doc.faces);
console.log(`Bàn ${board.width}×${board.height}: ${documents.length} tờ, ${faces.length} mặt, ${faces.flatMap(face => face.pointIds).length} điểm, ${used.size} ảnh có trong manifest và public/img.`);
console.log(`Vệt nước liền ${dossier.openingDocuments.join(' → ')}. Chồng trên/dưới: ${overlaps.join('; ')}. Ngoại lệ: ${exceptions}.`);
