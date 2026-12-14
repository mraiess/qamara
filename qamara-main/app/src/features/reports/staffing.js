/** Validation de saisie uniquement. Laravel devra refaire ces contrôles.
 * Les champs restent des chaînes pendant l'édition : vide n'est jamais converti en zéro.
 * La limite safe-integer est technique, pas une limite métier d'effectif approuvée.
 */
export function validateStaffDraft(draft) {
  const errors = {};
  function countRow({ id, label, value }, requireLabel) {
    const count = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(count)) {
      errors[id] = 'Saisissez un entier positif ou nul, sans décimale.';
    }
    if (requireLabel && !label?.trim()) errors[`${id}-label`] = 'Saisissez le nom de la catégorie.';
    return { id, label, count };
  }
  const staff = draft.map((team) => {
    if (!Array.isArray(team.categories)) return countRow(team, false);
    if (!team.label?.trim()) errors[`${team.id}-label`] = 'Saisissez le nom de l’équipe.';
    if (!team.categories.length) errors[team.id] = 'Ajoutez au moins une catégorie.';
    return { id: team.id, label: team.label, categories: team.categories.map((row) => countRow(row, true)) };
  });
  if (Object.keys(errors).length === 0 && staff.length && staffingTotal(staff) === null) {
    errors.total = 'Le total dépasse la précision numérique disponible.';
  }
  return { errors, staff: Object.keys(errors).length ? null : staff };
}

export function createStaffDraft(staff) {
  return staff.map(({ id, label, count, categories }) => Array.isArray(categories)
    ? { id, label, categories: createStaffDraft(categories) }
    : { id, label, value: count == null ? '' : String(count) });
}

/** Ne pas masquer une valeur absente ou dépasser la précision des entiers JS.
 * Les totaux reçus pour une équipe détaillée ne font jamais autorité.
 */
export function staffingTotal(staff) {
  if (!staff?.length) return null;
  let total = 0;
  for (const team of staff) {
    const count = Array.isArray(team.categories) ? staffingTotal(team.categories) : team.count;
    if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(total + count)) return null;
    total += count;
  }
  return total;
}
