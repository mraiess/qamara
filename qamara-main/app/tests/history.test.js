import assert from 'node:assert/strict';
import test from 'node:test';

test('le filtre de date renvoie uniquement les rapports correspondants', async () => {
  const { filterReports } = await import('../src/features/reports/history.js');
  const reports = [{ id: 'a', date: '2026-12-05' }, { id: 'b', date: '2026-12-04' }];
  assert.deepEqual(filterReports(reports, '2026-12-04').map(({ id }) => id), ['b']);
  assert.deepEqual(filterReports(reports, '2026-01-01'), []);
  assert.equal(filterReports(reports, '').length, 2);
});
