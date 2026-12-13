/** Conserver les trous : ne jamais interpoler ou transformer null en zéro.
 * L'index original préserve la date à sa place sur l'axe horizontal.
 */
export function splitHistorySegments(rows) {
  const segments = [];
  let current = [];
  rows.forEach(({ value }, index) => {
    if (value === null) {
      if (current.length) segments.push(current);
      current = [];
    } else {
      current.push({ index, value });
    }
  });
  if (current.length) segments.push(current);
  return segments;
}
