import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const hasText = value => typeof value === 'string' && value.trim().length > 0;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function minutes(time) {
  assert.match(time, timePattern);
  const [hours, mins] = time.split(':').map(Number);
  return 60 * hours + mins;
}

function validate(data) {
  const { documents, focuses, overlays, scoring, clocks, chills } = data;
  assert.equal(documents.length, 14);
  assert.equal(focuses.length, 5);
  assert.equal(chills.length, 3);
  assert.equal(new Set(data.people).size, 6);
  assert.equal(documents.filter(doc => doc.type === 'Lời khai').length, 5);
  const docs = new Set();
  const points = new Map();
  for (const doc of documents) {
    assert.match(doc.id, /^D(0[1-9]|1[0-4])$/);
    assert(!docs.has(doc.id), `Lặp tài liệu ${doc.id}`);
    docs.add(doc.id);
    assert([doc.title, doc.type, doc.author, doc.summary].every(hasText), `Thiếu mô tả ${doc.id}`);
    assert.match(doc.date, /^1999-11-(0[1-9]|1[0-5])$/);
    assert.match(doc.time, timePattern);
    assert(['tower', 'red'].includes(doc.clock));
    assert(doc.points.some(point => point.actions.some(action => action !== 'read')), `${doc.id} thiếu lớp ẩn`);
    for (const point of doc.points) {
      assert(point.id.startsWith(`${doc.id}.`) && /^D\d\d\.[a-z]$/.test(point.id), `Sai vị trí ${point.id}`);
      assert(!points.has(point.id), `Trùng điểm ${point.id}`);
      assert([point.location, point.text].every(hasText), `Thiếu nội dung ${point.id}`);
      assert(point.actions.length && point.actions.every(action => Object.hasOwn(data.actions, action)), `Sai thao tác ${point.id}`);
      if (point.facts?.time) assert(point.text.includes(point.facts.time), `Giờ không khớp chữ in tại ${point.id}`);
      points.set(point.id, { ...point, doc });
    }
  }

  function at(id) {
    assert(points.has(id), `Không có điểm chứng cứ ${id}`);
    return points.get(id);
  }
  const fact = id => at(id).facts;
  assert(data.openingDocuments.every(id => docs.has(id)));
  for (const item of chills) {
    assert(hasText(item.text) && new Set(item.whenAll).size >= 2, `Thiếu điều kiện ${item.id}`);
    item.whenAll.forEach(at);
  }
  const [low, high] = clocks.shiftRange;
  const anchors = [['D12.a', 'D11.a'], ['D12.d', 'D11.b'], ['D08.a', 'D11.a']];
  const layerInputs = {
    carbon: ['D10.c', 'D09.b'], clocks: [...anchors[0], ...anchors[1]],
    photo: [...anchors[2], 'D08.b'], call: ['D12.c', 'D01.b'],
    chart: ['D09.a', 'D13.a', 'D13.b'], sole: ['D01.d', 'D14.a', 'D14.b'],
  };
  assert.deepEqual(Object.keys(overlays).sort(), Object.keys(layerInputs).sort());
  for (const [name, layer] of Object.entries(overlays)) {
    assert(hasText(layer.instruction));
    layer.points.forEach(at);
    assert.deepEqual(layer.points, layerInputs[name], `Sai mốc chồng ${name}`);
  }
  assert.deepEqual([low, high], [-10, 10]);
  const offsets = [];
  for (let shift = low; shift <= high; shift++) {
    if (anchors.every(([red, tower]) => at(red).doc.clock === 'red' && at(tower).doc.clock === 'tower'
      && fact(red).event === fact(tower).event && minutes(fact(red).time) + shift === minutes(fact(tower).time))) {
      offsets.push(shift);
    }
  }
  assert.deepEqual(offsets, [-4], 'Chuông, ảnh và màn phải cho đúng một độ lệch');
  const [shift] = offsets;
  function towerTime(id) {
    const { doc, facts } = at(id);
    const local = minutes(facts.time) + (doc.clock === 'red' ? shift : 0);
    return new Date(local * 60000).toISOString().slice(11, 16);
  }
  const screen = fact('D11.b');
  const lost = towerTime('D12.b');
  const called = towerTime('D12.c');
  const photo = towerTime('D08.b');
  assert.deepEqual([lost, called, screen.time, photo], ['23:43', '23:45', '23:47', '23:47']);
  assert.equal(fact('D02.b').signal, fact('D12.b').signal);
  assert.equal(fact('D01.b').time, called);
  assert.equal(fact('D01.b').receiver, fact('D12.c').receiver);
  assert.equal(fact('D03.b').voiceMark, fact('D12.c').voiceMark);
  assert.equal(fact('D03.b').speaker, fact('D06.b').speaker);
  const current = fact('D11.c');
  assert(current.continuous && current.current > 0 && current.sharedSupply && !current.battery);
  assert(fact('D08.b').storeLit && !fact('D08.b').towerVisible && screen.manual);

  const receipt = fact('D09.c');
  const log = fact('D09.b');
  const columns = fact('D10.c').holes.map(col => log.columns + 1 - col).sort((left, right) => left - right);
  const matches = Object.keys(log.holes).filter(key => log.holes[key].join() === columns.join());
  assert.deepEqual(matches, ['06'], 'Lỗ kẹp phải nhận dạng duy nhất liên 06');
  for (const id of ['D06.a', 'D09.a', 'D10.b']) assert.equal(fact(id).ticket, matches[0]);
  assert.equal(receipt.time, fact('D06.a').time);
  assert.equal(receipt.recipient, fact('D06.a').recipient);
  assert.equal(receipt.order, fact('D10.b').order);
  const chart = fact('D13.a');
  const { row, landmarks } = fact('D13.b');
  const [originX, originY] = chart.tower;
  const crossings = ['old', 'drift'].map(position => {
    assert.deepEqual(chart[position], fact('D09.a')[position]);
    const [pinX, pinY] = chart[position];
    return originX + (row - originY) * (pinX - originX) / (pinY - originY);
  });
  assert.deepEqual(crossings.map(col => landmarks[col]), ['Bến Trong', 'Đá Răng Lược']);
  assert.deepEqual(fact('D01.a').watch, [fact('D01.d').owner]);
  assert.deepEqual(fact('D01.d').sole, fact('D14.a').sole);
  const alignments = {
    carbon: { mirror: true, columns }, clocks: { shift }, photo: { shift, time: photo },
    call: { shift, time: called }, chart: { columns: crossings, cover: 'Ngọn cao' },
    sole: { rotation: 180, mirror: false },
  };
  const answers = {
    F1: receipt,
    F2: { shift, time: lost, order: 'Trước' },
    F3: { blackout: 'Không', current: current.current, barrier: screen.barrier },
    F4: { ...fact('D06.b'), time: called, receiver: fact('D12.c').receiver },
    F5: { keeper: fact('D01.d').owner, hazard: landmarks[crossings[1]], route: fact('D14.a').route },
  };

  const rebuttals = {
    F1: [['D06.a', 'D04.a'], ['D09.c', 'D04.a']],
    F3: [['D07.a', 'D05.a'], ['D11.c', 'D05.a']],
    F4: [['D06.b', 'D03.a']],
  };
  const completed = new Set();
  const usedDocs = new Set();
  const usedLayers = new Set();
  const report = [];
  assert.deepEqual(scoring.relations, ['khớp', 'bác', 'trước']);
  assert.deepEqual(scoring.symmetric, ['khớp']);
  assert.equal(scoring.threadsPerFocus, 4);
  for (const focus of focuses) {
    const { id, answer, fields, evidence, hints } = focus;
    assert(Object.hasOwn(answers, id) && !completed.has(id), `Sai hoặc lặp trọng điểm ${id}`);
    assert(focus.requires.every(parent => completed.has(parent)), `${id}: điều kiện trước chưa giải được`);
    assert([focus.question, focus.trap, focus.explanation, focus.retry].every(hasText));
    assert(hints.length === 3 && new Set(hints).size === 3 && hints.every(hasText), `${id}: thiếu gợi ý`);
    assert.deepEqual(answer, answers[id], `${id}: đáp án không khớp vật chứng`);
    assert.deepEqual(Object.keys(fields).sort(), Object.keys(answer).sort());
    for (const [key, field] of Object.entries(fields)) {
      const value = answer[key];
      assert(hasText(field.label));
      if (field.input === 'time') assert.match(value, timePattern);
      else if (field.input === 'shift') assert(offsets.includes(value));
      else {
        const options = field.input === 'people' ? data.people : field.options;
        assert(options.length > 1 && new Set(options).size === options.length && options.includes(value), `${id}: sai lựa chọn ${key}`);
      }
    }
    assert(focus.overlays.length > 0);
    for (const name of focus.overlays) {
      assert(Object.hasOwn(alignments, name), `Không có phép chồng ${name}`);
      assert.deepEqual(overlays[name].expected, alignments[name], `${id}: sai phép chồng ${name}`);
      usedLayers.add(name);
    }
    assert.equal(evidence.length, scoring.threadsPerFocus, `${id}: thiếu nhóm bằng chứng`);
    assert(focus.slots.length === evidence.length && focus.slots.every(hasText), `${id}: thiếu nhãn ô`);
    const edges = new Set();
    const sources = new Set();
    const objections = [];
    for (const group of evidence) {
      assert(Array.isArray(group) && group.length, `${id}: nhóm bằng chứng rỗng`);
      for (const edge of group) {
        assert.equal(edge.length, 3);
        const [from, relation, to] = edge;
        const left = at(from).doc.id;
        const right = at(to).doc.id;
        assert(left !== right && scoring.relations.includes(relation), `${id}: dây không hợp lệ ${edge}`);
        if (relation === 'bác') objections.push([from, to]);
        if (relation === 'trước') assert(towerTime(from) < towerTime(to), `${id}: ngược giờ ${edge}`);
        const key = scoring.symmetric.includes(relation) ? [from, to].sort().join(':') : edge.join(':');
        assert(!edges.has(key), `${id}: dây trùng ${edge}`);
        edges.add(key);
        sources.add(left).add(right);
        usedDocs.add(left).add(right);
      }
    }
    assert.deepEqual(objections, rebuttals[id] ?? [], `${id}: sai lời đối chất hoặc đảo chiều bác`);
    completed.add(id);
    report.push(`${id}: ${evidence.length} nhóm, ${sources.size} tài liệu, ${hints.length} gợi ý · ${Object.values(answer).join(' / ')}`);
  }
  assert.deepEqual(usedDocs, docs, 'Có tài liệu chưa tham gia suy luận');
  assert.deepEqual(usedLayers, new Set(Object.keys(alignments)));
  assert.equal((scoring.threadsPerFocus * scoring.perGroup + scoring.completeBonus) * completed.size, scoring.max);
  assert.equal(scoring.max, 100);
  console.log(`Hồ Sơ Lam Đảo · ${docs.size} tài liệu, ${points.size} vị trí, ${usedLayers.size} phép chồng`);
  console.log(report.join('\n'));
  console.log(`ĐẠT: ${completed.size}/5 đáp án đủ chứng cứ; ${chills.length} khoảnh khắc; tối đa ${scoring.max} điểm.`);
}

try {
  const input = process.argv[2] === '-' ? 0 : process.argv[2] ?? new URL('../case.json', import.meta.url);
  validate(JSON.parse(readFileSync(input, 'utf8')));
} catch (error) {
  console.error(`KHÔNG ĐẠT: ${error.message}`);
  process.exitCode = 1;
}
