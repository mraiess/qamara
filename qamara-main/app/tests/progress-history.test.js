import assert from 'node:assert/strict';
import test from 'node:test';

test('une absence coupe la courbe, tandis que zéro reste une observation', async () => {
  const { splitHistorySegments } = await import('../src/features/reports/progress-history.js');
  assert.deepEqual(splitHistorySegments([
    { date: '2026-12-01', value: 0 },
    { date: '2026-12-02', value: null },
    { date: '2026-12-03', value: 20 },
    { date: '2026-12-04', value: 25 },
  ]), [[{ index: 0, value: 0 }], [{ index: 2, value: 20 }, { index: 3, value: 25 }]]);
  assert.deepEqual(splitHistorySegments([{ date: '2026-12-01', value: null }]), []);
});
