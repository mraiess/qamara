import assert from 'node:assert/strict';
import test from 'node:test';

test('la liste de validation filtre les métadonnées sans inventer le contenu du rapport', async () => {
  const { filterReviewReports } = await import('../src/features/reports/review.js');
  const reports = [
    { id: 'a', date: '2026-12-05', status: 'submitted', label: 'Bloc A' },
    { id: 'b', date: '2026-12-06', status: 'validated', label: 'Villa' },
  ];
  assert.deepEqual(filterReviewReports(reports, { date: '', status: 'submitted', search: 'bloc' }), [reports[0]]);
  assert.deepEqual(filterReviewReports(reports, { date: '2026-01-01', status: '', search: '' }), []);
  assert.equal(reports.length, 2);
});

test('les dépenses conservent le montant en texte, la devise inconnue et les zéros sans calcul financier', async () => {
  const { validateExpenseDraft, filterExpenses } = await import('../src/features/expenses/expenses.js');
  const draft = { date: '2026-12-05', label: 'Acier', amount: '0', currency: '', note: '' };
  assert.deepEqual(validateExpenseDraft(draft), {});
  assert.equal(draft.amount, '0');
  const errors = validateExpenseDraft({ ...draft, date: '2026-02-30', amount: '1e3', label: '' });
  assert.ok(errors.date);
  assert.ok(errors.amount);
  assert.ok(errors.label);
  assert.deepEqual(filterExpenses([{ ...draft, id: 'a' }], { date: '', search: 'ACIER' }).map(({ id }) => id), ['a']);
});
