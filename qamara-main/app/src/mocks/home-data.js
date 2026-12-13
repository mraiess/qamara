import { equipmentGroups } from './equipment-data.js';

// Jeu fictif repris du preview. Ne jamais l'utiliser comme seed de production.
const report = {
    id: 'demo-report',
    date: '2026-12-06',
    statusLabel: 'Brouillon',
    staff: [
      { id: 'team-1', label: 'EMMAKHLI OMAR', count: 26 },
      { id: 'team-2', label: 'Divers', count: 16 },
      { id: 'team-3', label: 'Mensuels', count: 7 },
      { id: 'team-4', label: 'Sécurité', count: 7 },
    ],
    photos: [],
    equipmentGroups,
    completedSections: ['effectifs', 'grues', 'engins'],
};

export const homeData = {
  mode: 'demo',
  report,
  // Exemple validé indépendant : changer de rôle ne "valide" jamais le brouillon.
  readOnlyReport: {
    ...structuredClone(report),
    id: 'demo-validated-report',
    date: '2026-12-05',
    statusLabel: 'Validé · exemple',
  },
  recentReports: [
    { id: 'demo-2026-12-05', date: '2026-12-05', statusLabel: 'Validé' },
    { id: 'demo-2026-12-04', date: '2026-12-04', statusLabel: 'Validé' },
  ],
};
