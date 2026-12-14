import assert from 'node:assert/strict';
import test from 'node:test';

const item = (id) => ({
  id, designation: 'Équipement de démonstration', operator: '', entryDate: '', status: '', photo: null,
});

test('ajouter du matériel vierge conserve les groupes et les snapshots indépendants', async () => {
  const { createEquipmentState, equipmentReducer, createEquipmentItem } = await import('../src/features/equipment/equipment.js');
  const first = createEquipmentItem();
  const second = createEquipmentItem();
  assert.notEqual(first.id, second.id);
  assert.deepEqual({ ...first, id: 'x' }, { id: 'x', designation: '', operator: '', entryDate: '', status: '', photo: null });
  const initial = createEquipmentState();
  let next = equipmentReducer(initial, { type: 'add', group: 'grues', item: first });
  assert.equal(next.grues.draft.length, 1);
  assert.equal(next.engins.draft.length, 0);
  assert.equal(next.grues.saved.length, 0);
  assert.equal(initial.grues.draft.length, 0);
  next = equipmentReducer(next, { type: 'add', group: 'engins', item: second });
  next = equipmentReducer(next, { type: 'save', group: 'engins' });
  next = equipmentReducer(next, { type: 'reset', group: 'grues' });
  assert.equal(next.grues.draft.length, 0);
  assert.equal(next.engins.saved.length, 1);
  assert.deepEqual(equipmentReducer(next, { type: 'add', group: 'unknown', item: first }), next);
  assert.deepEqual(equipmentReducer(next, { type: 'add', group: 'engins', item: second }), next, 'Pas de doublon d’identifiant');
});

test('les brouillons et les snapshots Grues/Engins sont indépendants', async () => {
  const { createEquipmentState, equipmentReducer, isEquipmentDirty } = await import('../src/features/equipment/equipment.js');
  const initial = { grues: [item('crane-1')], engins: [item('machine-1')] };
  const state = createEquipmentState(initial);
  const next = equipmentReducer(state, { type: 'change', group: 'grues', id: 'crane-1', field: 'operator', value: 'Opérateur démo' });
  assert.equal(next.grues.draft[0].operator, 'Opérateur démo');
  assert.equal(next.grues.saved[0].operator, '');
  assert.equal(next.engins.draft[0].operator, '');
  assert.equal(initial.grues[0].operator, '');
  assert.equal(isEquipmentDirty(next.grues), true);
  assert.equal(isEquipmentDirty(next.engins), false);
});

test('conserver puis annuler restaure le dernier snapshot de la session, pas les valeurs initiales', async () => {
  const { createEquipmentState, equipmentReducer, isEquipmentDirty } = await import('../src/features/equipment/equipment.js');
  let state = createEquipmentState({ grues: [item('crane-1')], engins: [] });
  state = equipmentReducer(state, { type: 'change', group: 'grues', id: 'crane-1', field: 'designation', value: 'Grue modifiée' });
  state = equipmentReducer(state, { type: 'save', group: 'grues' });
  assert.equal(isEquipmentDirty(state.grues), false);
  state = equipmentReducer(state, { type: 'change', group: 'grues', id: 'crane-1', field: 'designation', value: 'Autre saisie' });
  state = equipmentReducer(state, { type: 'reset', group: 'grues' });
  assert.equal(state.grues.draft[0].designation, 'Grue modifiée');
  assert.equal(isEquipmentDirty(state.grues), false);
});

test('une date absente est distincte d’une date impossible, les champs non confirmés restent facultatifs', async () => {
  const { validateEquipment } = await import('../src/features/equipment/equipment.js');
  assert.deepEqual(validateEquipment([{ ...item('a'), designation: '' }]), {});
  for (const entryDate of ['2026-02-30', '2026-02-29', '2026-13-01', 'date invalide']) {
    assert.ok(validateEquipment([{ ...item('a'), entryDate }]).a?.entryDate, entryDate);
  }
  assert.deepEqual(validateEquipment([{ ...item('a'), entryDate: '2028-02-29', status: 'En panne' }]), {});
  assert.ok(validateEquipment([{ ...item('a'), status: 'État non proposé' }]).a?.status);
});

test('une sauvegarde locale invalide ne remplace pas les valeurs précédemment conservées', async () => {
  const { createEquipmentState, equipmentReducer } = await import('../src/features/equipment/equipment.js');
  let state = createEquipmentState({ grues: [item('crane-1')], engins: [] });
  state = equipmentReducer(state, { type: 'change', group: 'grues', id: 'crane-1', field: 'entryDate', value: '2026-02-30' });
  const next = equipmentReducer(state, { type: 'save', group: 'grues' });
  assert.equal(next.grues.saved[0].entryDate, '');
  assert.equal(next.grues.draft[0].entryDate, '2026-02-30');
});

test('identifiants, groupes et champs inconnus ne sont pas modifiés par le formulaire', async () => {
  const { createEquipmentState, equipmentReducer } = await import('../src/features/equipment/equipment.js');
  const state = createEquipmentState({ grues: [item('crane-1')], engins: [] });
  for (const action of [
    { type: 'change', group: 'grues', id: 'crane-1', field: 'id', value: 'autre' },
    { type: 'change', group: 'inconnu', id: 'crane-1', field: 'operator', value: 'x' },
    { type: 'change', group: 'engins', id: 'crane-1', field: 'operator', value: 'x' },
  ]) {
    assert.deepEqual(equipmentReducer(state, action), state);
  }
});
