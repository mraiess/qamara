import assert from 'node:assert/strict';
import test from 'node:test';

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
