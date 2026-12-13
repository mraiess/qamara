// Modèle de formulaire provisoire, pas un schéma comptable ni un contrat Laravel.
export const emptyExpense = { date: '', label: '', amount: '', currency: '', note: '' };

export function validateExpenseDraft(draft) {
  const errors = {};
  const date = new Date(`${draft.date}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || Number.isNaN(date.valueOf())
    || date.toISOString().slice(0, 10) !== draft.date) errors.date = 'Indiquez une date valide.';
  if (!draft.label.trim()) errors.label = 'Indiquez un libellé.';
  // Pas de conversion float, d'arrondi ni de restriction financière non approuvée.
  if (!/^-?\d+(?:[.,]\d+)?$/.test(draft.amount)) errors.amount = 'Indiquez un montant décimal, sans séparateur de milliers.';
  return errors;
}

export function filterExpenses(expenses, { date = '', search = '' }) {
  const query = search.trim().toLocaleLowerCase('fr');
  return expenses.filter((expense) => (!date || expense.date === date)
    && (!query || expense.label.toLocaleLowerCase('fr').includes(query)));
}
