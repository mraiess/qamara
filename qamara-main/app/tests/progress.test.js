import assert from 'node:assert/strict';
import test from 'node:test';

test('les phases actuelles sont neuf pour un bloc et cinq pour une villa, sans déduction du libellé', async () => {
  const { resolveProgressStages } = await import('../src/features/reports/progress.js');
  const bloc = resolveProgressStages({ type: 'bloc' });
  const villa = resolveProgressStages({ type: 'villa' });
  assert.equal(bloc.stages.length, 9);
  assert.equal(bloc.stages.at(-1).label, 'Plancher R+3');
  assert.equal(villa.stages.length, 5);
  assert.equal(villa.stages.at(-1).label, 'Plancher R+1');
  assert.equal(resolveProgressStages({ label: 'BLOC A' }).stages.length, 0);
});

test('une configuration explicite permet de changer les phases sans modifier le composant et échoue si elle est incohérente', async () => {
  const { resolveProgressStages, approvedProgressStages } = await import('../src/features/reports/progress.js');
  const catalog = [...approvedProgressStages, { id: 'custom', label: 'Phase supplémentaire' }];
  assert.deepEqual(resolveProgressStages({ type: 'bloc', stageIds: ['custom', 'foundation'] }, catalog).stages.map(({ id }) => id), ['custom', 'foundation']);
  assert.equal(resolveProgressStages({ type: 'bloc', stageIds: [] }, catalog).stages.length, 0);
  assert.ok(resolveProgressStages({ stageIds: ['unknown'] }, catalog).error);
  assert.ok(resolveProgressStages({ stageIds: ['foundation', 'foundation'] }, catalog).error);
  assert.ok(resolveProgressStages({ stageIds: ['foundation'] }, [...catalog, catalog[0]]).error);
});

test('la saisie conserve zéro, inconnus et décimales exactes sans arrondi ni limite de précision métier inventée', async () => {
  const { createProgressDraft, validateProgressDraft, resolveProgressStages } = await import('../src/features/reports/progress.js');
  const stages = resolveProgressStages({ type: 'villa' }).stages;
  const draft = createProgressDraft('villa', stages, [{ unitId: 'villa', stageId: 'foundation', value: 0 }], 4);
  assert.equal(draft.values.foundation, '0');
  assert.equal(draft.values[stages[1].id], '');
  draft.values[stages[1].id] = '12,34567890123456789';
  const result = validateProgressDraft(stages, draft.values);
  assert.deepEqual(result.errors, {});
  assert.equal(result.entries[0].percentage, '0');
  assert.equal(result.entries[1].percentage, '12.34567890123456789');
  assert.equal(result.entries[2].percentage, null);
  assert.equal(draft.version, 4);
});

test('les pourcentages hors bornes et syntaxes ambiguës sont refusés, y compris au-delà de la précision float', async () => {
  const { validateProgressDraft } = await import('../src/features/reports/progress.js');
  for (const value of ['-1', '101', '100.0000000000000000001', '1e2', 'NaN', 'Infinity', '1 000', '1,2.3']) {
    assert.ok(validateProgressDraft([{ id: 'phase' }], { phase: value }).errors.phase, value);
  }
  for (const value of ['0', '100', '100,000', '000.25', '99.9999999999999999999', '']) {
    assert.deepEqual(validateProgressDraft([{ id: 'phase' }], { phase: value }).errors, {}, value);
  }
});

test('les brouillons sont limités aux phases de leur configuration et la recherche ne change pas les unités', async () => {
  const { createProgressDraft, filterProgressUnits, resolveProgressStages, validateProgressDraft } = await import('../src/features/reports/progress.js');
  const units = [{ id: 'a', label: 'BLOC A', type: 'bloc' }, { id: 'v', label: 'Villa été', type: 'villa' }];
  const phases = resolveProgressStages(units[1]).stages;
  const draft = createProgressDraft('v', phases, [
    { unitId: 'a', stageId: 'foundation', value: 99 },
    { unitId: 'v', stageId: 'slab_r3', value: 20 },
  ], 0);
  assert.equal(draft.values.foundation, '');
  const entries = validateProgressDraft(phases, { ...draft.values, slab_r3: '85' }).entries;
  assert.equal(entries.some(({ stageId }) => stageId === 'slab_r3'), false);
  assert.deepEqual(filterProgressUnits(units, 'ETE', 'villa'), [units[1]]);
  assert.equal(units.length, 2);
});
