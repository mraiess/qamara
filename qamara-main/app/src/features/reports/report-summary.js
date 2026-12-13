export const reportSections = [
  { id: 'effectifs', label: 'Effectifs', icon: 'team' },
  { id: 'grues', label: 'État des grues', icon: 'crane' },
  { id: 'engins', label: 'Engins et matériel roulant', icon: 'truck' },
  { id: 'beton', label: 'Béton et armature', icon: 'concrete' },
  { id: 'avancement', label: 'Avancement', icon: 'progress' },
  { id: 'photos', label: 'Photos du chantier', icon: 'photos' },
];

/** Indicateurs d'affichage uniquement : aucune formule d'avancement global.
 * La complétude des sections n'est pas une validation métier du rapport.
 */
export function summarizeReport(report) {
  const knownSections = new Set(reportSections.map(({ id }) => id));
  const total = Array.isArray(report.staff) && report.staff.every(({ count }) => Number.isSafeInteger(count) && count >= 0)
    ? report.staff.reduce((sum, { count }) => sum + count, 0) : null;
  return {
    staffCount: Number.isSafeInteger(total) ? total : null,
    teamCount: Array.isArray(report.staff) ? report.staff.length : null,
    photoCount: Array.isArray(report.photos) ? report.photos.length : null,
    completedCount: Array.isArray(report.completedSections) ? new Set(report.completedSections.filter((id) => knownSections.has(id))).size : null,
  };
}

export function formatReportDate(date) {
  // Une date de rapport n'est pas un instant UTC : éviter le décalage de jour.
  const parsed = new Date(`${date}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) return 'Date non fournie';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(parsed);
}
