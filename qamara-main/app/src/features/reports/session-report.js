/** Modèle de lecture local. Ne pas lire equipmentGroups dans le jeu initial :
 * les données conservées par l'éditeur sont dans groups.*.saved.
 * Aucun brouillon, détail par métier déduit ou avancement synthétique n'est ajouté.
 */
export function buildSessionReport(report, equipmentGroups) {
  return structuredClone({
    date: report.date,
    statusLabel: report.statusLabel,
    staff: report.staff,
    totalStaff: report.staff.reduce((total, team) => total + team.count, 0),
    groups: { grues: equipmentGroups.grues.saved, engins: equipmentGroups.engins.saved },
    photos: report.photos,
  });
}
