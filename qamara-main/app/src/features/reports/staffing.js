/** Validation de saisie uniquement. Laravel devra refaire ces contrôles.
 * Les champs restent des chaînes pendant l'édition : vide n'est jamais converti en zéro.
 * La limite safe-integer est technique, pas une limite métier d'effectif approuvée.
 */
export function validateStaffDraft(draft) {
  const errors = {};
  const staff = draft.map(({ id, label, value }) => {
    const count = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(count)) {
      errors[id] = 'Saisissez un entier positif ou nul, sans décimale.';
    }
    return { id, label, count };
  });
  if (Object.keys(errors).length === 0 && !Number.isSafeInteger(staff.reduce((sum, row) => sum + row.count, 0))) {
    errors.total = 'Le total dépasse la précision numérique disponible.';
  }
  return { errors, staff: Object.keys(errors).length ? null : staff };
}

export function createStaffDraft(staff) {
  return staff.map(({ id, label, count }) => ({ id, label, value: count == null ? '' : String(count) }));
}
