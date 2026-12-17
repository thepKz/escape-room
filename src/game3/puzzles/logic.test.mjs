import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MORSE, encodeMorse, decodeMorse, normalizeMorse, shiftChar, caesar,
  frequencyOffset, staticLevel, validateCircuit, segmentsCross,
} from './logic.js';

test('bảng Morse đủ A-Z và 0-9', () => {
  assert.equal(Object.keys(MORSE).length, 36);
  assert.equal(MORSE.S, '...');
  assert.equal(MORSE[0], '-----');
});

test('encodeMorse', () => {
  assert.equal(encodeMorse('SOS'), '... --- ...');
  assert.equal(encodeMorse('A1'), '.- .----');
  assert.equal(encodeMorse('Hải đăng'), '.... .- .. / -.. .- -. --.');
  assert.equal(encodeMorse('  a   b  '), '.- / -...');
  assert.equal(encodeMorse(''), '');
});

test('decodeMorse hai chiều', () => {
  assert.equal(decodeMorse('... --- ...'), 'SOS');
  for (const t of ['SOS', 'TIN HIEU CUOI 73', 'HAI DANG']) {
    assert.equal(decodeMorse(encodeMorse(t)), t);
  }
  assert.equal(decodeMorse('........'), '?');
  assert.equal(decodeMorse(''), '');
});

test('normalizeMorse', () => {
  assert.equal(normalizeMorse('  ·−·   //  −−  '), '.-. / --');
  assert.equal(normalizeMorse('.- .-  /  -...'), '.- .- / -...');
  assert.equal(normalizeMorse('... / '), '...');
  assert.equal(normalizeMorse(null), '');
});

test('shiftChar và caesar có vòng', () => {
  assert.equal(shiftChar('Z', 1), 'A');
  assert.equal(shiftChar('a', -1), 'z');
  assert.equal(shiftChar('1', 3), '1');
  assert.equal(caesar('ABC', 3), 'DEF');
  assert.equal(caesar('XYZ', 3), 'ABC');
  assert.equal(caesar('ABC', -3), 'XYZ');
  assert.equal(caesar('ABC', 29), 'DEF');
  assert.equal(caesar('Hải Đăng', 1), 'Ibj Eboh');
  assert.equal(caesar('Xin chào', 0), 'Xin chao');
  assert.equal(caesar('AE', 1, 'ABCDE'), 'BA');
});

test('frequencyOffset và staticLevel', () => {
  assert.equal(frequencyOffset(90, 100), 10);
  assert.equal(staticLevel(0, 2), 0);
  assert.equal(staticLevel(2, 2), 0);
  assert.equal(staticLevel(100, 2, 20), 1);
  assert.equal(staticLevel(11, 2, 20), 0.5);
  assert.equal(staticLevel(-11, 2, 20), 0.5);
});

test('segmentsCross', () => {
  assert.equal(segmentsCross({ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 0 }), true);
  assert.equal(segmentsCross({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 5 }, { x: 10, y: 5 }), false);
  assert.equal(segmentsCross({ x: 0, y: 0 }, { x: 5, y: 5 }, { x: 5, y: 5 }, { x: 10, y: 0 }), false);
});

const nodes = { A: { x: 0, y: 0 }, B: { x: 10, y: 10 }, C: { x: 10, y: 0 }, D: { x: 0, y: 10 } };

test('validateCircuit hợp lệ, không phân biệt chiều', () => {
  const rules = { pairs: [['A', 'C'], ['B', 'D']], maxWires: 2, forbidCross: true, nodes };
  const r = validateCircuit([['C', 'A'], ['D', 'B']], rules);
  assert.equal(r.ok, true);
  assert.equal(r.reason, 'ok');
  assert.deepEqual(r.crossings, []);
});

test('validateCircuit sai: thiếu và thừa', () => {
  const rules = { pairs: [['A', 'C'], ['B', 'D']], maxWires: 2, forbidCross: true, nodes };
  const r = validateCircuit([['A', 'C'], ['A', 'D']], rules);
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'extra');
  assert.deepEqual(r.missing, [['B', 'D']]);
  assert.deepEqual(r.extra, [['A', 'D']]);
  assert.equal(validateCircuit([['A', 'C']], rules).reason, 'missing');
});

test('validateCircuit quá nhiều dây', () => {
  const rules = { pairs: [['A', 'C']], maxWires: 1, nodes };
  assert.equal(validateCircuit([['A', 'C'], ['B', 'D']], rules).reason, 'too-many');
});

test('validateCircuit giao nhau', () => {
  const rules = { pairs: [['A', 'B'], ['C', 'D']], maxWires: 2, forbidCross: true, nodes };
  const r = validateCircuit([['A', 'B'], ['C', 'D']], rules);
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'cross');
  assert.equal(r.crossings.length, 1);
  assert.equal(validateCircuit([['A', 'B'], ['C', 'D']], { ...rules, forbidCross: false }).ok, true);
});
