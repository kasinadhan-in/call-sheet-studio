import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeSheet, encodeSheet, sortSchedule } from './sheet.js';

const sheet = {
  production: 'മഴ',
  shootDate: '2026-12-15',
  location: 'Kochi',
  generalCall: '07:00',
  scenes: [{ id: 's1', sceneNumber: '2', description: 'Exterior', time: '09:00' }],
  cast: [{ id: 'c1', name: 'Asha', character: 'Lead', callTime: '06:30' }],
};

test('shared sheets round-trip, including Unicode text', () => {
  assert.deepEqual(decodeSheet(encodeSheet(sheet)), sheet);
});

test('cast and scenes are sorted together by scheduled time', () => {
  assert.deepEqual(sortSchedule(sheet).map((item) => item.kind), ['cast', 'scene']);
});

test('same-time scenes appear before cast calls', () => {
  const sameTime = { ...sheet, scenes: [{ id: 's2', sceneNumber: '2', description: 'Exterior', time: '06:30' }] };
  assert.deepEqual(sortSchedule(sameTime).map((item) => item.kind), ['scene', 'cast']);
});
