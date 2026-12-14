// Étude visuelle reprise du prototype : ces points sont SYNTHÉTIQUES.
// Ne jamais appeler cette fonction depuis un adaptateur de données de production.
export const units = [
  'BLOC A', 'BLOC BG', 'BLOC BD', 'BLOC C', 'BLOC C1', 'BLOC C2', 'BLOC D',
  'BLOC D1', 'BLOC TW G', 'BLOC TW D',
  ...Array.from({ length: 6 }, (_, index) => `VILLA JU ${index + 1}`),
  ...Array.from({ length: 6 }, (_, index) => `VILLA ISO ${index + 1}`),
];
export const stages = ['Fondation', 'Élévation RDC', 'Plancher RDC', 'Élévation R+1', 'Plancher R+1'];
// Types explicites dans la fixture, jamais déduits des libellés par l'éditeur.
export const demoProgressUnits = units.map((label, index) => ({
  id: `demo-unit-${index}`, label, type: index < 10 ? 'bloc' : 'villa',
}));
const foundation = [30, 15, 15, 15, 15, 10, 15, 0, 10, 15, 10, 10, 10, 10, 10, 10, 0, 0, 0, 0, 0, 0];

export function demoHistory(unit, stage) {
  const base = stage === 0 ? foundation[unit] : 0;
  return [0, 0.15, null, 0.5, 0.65, 0.85, 1].map((factor, index) => {
    const date = new Date('2026-11-30T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + index);
    return { date: date.toISOString().slice(0, 10), value: factor === null || stage >= stages.length ? null : Math.round(base * factor) };
  });
}
