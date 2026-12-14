import assert from 'node:assert/strict';
import test from 'node:test';

test('les catégories libres produisent des totaux par équipe et chantier sans mutation', async () => {
  const { createStaffDraft, validateStaffDraft, staffingTotal } = await import('../src/features/reports/staffing.js');
  const staff = [
    { id: 'a', label: 'Équipe A', categories: [{ id: 'a1', label: 'Maçons libres', count: 3 }, { id: 'a2', label: 'Aides', count: 4 }] },
    { id: 'b', label: 'Équipe B', categories: [{ id: 'b1', label: 'Autre métier', count: 5 }] },
  ];
  const draft = createStaffDraft(staff);
  assert.equal(draft[0].categories[0].value, '3');
  const before = structuredClone(draft);
  const result = validateStaffDraft(draft);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.staff, staff);
  assert.equal(staffingTotal(result.staff.slice(0, 1)), 7);
  assert.equal(staffingTotal(result.staff.slice(1)), 5);
  assert.equal(staffingTotal(result.staff), 12);
  assert.deepEqual(draft, before);
  // Les totaux transmis ne remplacent jamais les sommes des catégories.
  assert.equal(staffingTotal([{ ...staff[0], count: 999 }]), 7);
});

test('catégories : noms et nombres manquants ou imprécis ne deviennent pas zéro', async () => {
  const { validateStaffDraft, staffingTotal } = await import('../src/features/reports/staffing.js');
  for (const value of ['', '-1', '1.5', '1e3', '9007199254740992']) {
    const result = validateStaffDraft([{ id: 'a', label: 'Équipe', categories: [{ id: 'c', label: 'Libre', value }] }]);
    assert.equal(result.staff, null);
    assert.ok(result.errors.c);
  }
  assert.equal(staffingTotal([{ categories: [{ count: null }] }]), null);
  assert.equal(staffingTotal([{ categories: [] }]), null);
  assert.equal(staffingTotal([]), null);
  assert.equal(staffingTotal([{ categories: [{ count: 9007199254740991 }, { count: 1 }] }]), null);
  for (const draft of [
    [{ id: 'a', label: ' ', categories: [{ id: 'c', label: 'Libre', value: '0' }] }],
    [{ id: 'a', label: 'Équipe', categories: [{ id: 'c', label: ' ', value: '0' }] }],
    [{ id: 'a', label: 'Équipe', categories: [] }],
  ]) assert.equal(validateStaffDraft(draft).staff, null);
});

test('les effectifs acceptent zéro et produisent des entiers, sans modifier la saisie', async () => {
  const { validateStaffDraft } = await import('../src/features/reports/staffing.js');
  const draft = [{ id: 'one', label: 'Équipe A', value: '0' }, { id: 'two', label: 'Équipe B', value: '12' }];
  const result = validateStaffDraft(draft);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.staff, [
    { id: 'one', label: 'Équipe A', count: 0 },
    { id: 'two', label: 'Équipe B', count: 12 },
  ]);
  assert.equal(draft[1].value, '12');
});

test('vide, négatif, décimal, exposant et valeur imprécise sont refusés', async () => {
  const { validateStaffDraft } = await import('../src/features/reports/staffing.js');
  for (const value of ['', ' ', '-1', '1.5', '1e3', 'Infinity', 'abc', '9007199254740992']) {
    const result = validateStaffDraft([{ id: 'one', label: 'Équipe A', value }]);
    assert.ok(result.errors.one, `La valeur ${JSON.stringify(value)} doit être refusée`);
    assert.equal(result.staff, null, 'Ne pas fournir de données partiellement valides à sauvegarder');
  }
});

test('la somme doit aussi rester un entier représentable sans perte', async () => {
  const { validateStaffDraft } = await import('../src/features/reports/staffing.js');
  const result = validateStaffDraft([
    { id: 'one', label: 'A', value: '9007199254740991' },
    { id: 'two', label: 'B', value: '1' },
  ]);
  assert.ok(result.errors.total);
  assert.equal(result.staff, null);
});
