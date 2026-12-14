import assert from 'node:assert/strict';
import test from 'node:test';

test('l’accueil additionne les catégories au lieu de lire un total d’équipe périmé', async () => {
  const { summarizeReport } = await import('../src/features/reports/report-summary.js');
  assert.equal(summarizeReport({ staff: [
    { count: 999, categories: [{ count: 3 }, { count: 4 }] },
    { categories: [{ count: 5 }] },
  ] }).staffCount, 12);
});

// Ces tests vérifient les valeurs visibles dans l'accueil, pas des totaux figés du preview.
test('les indicateurs suivent les équipes, les photos et les sections du rapport', async () => {
  const { summarizeReport } = await import('../src/features/reports/report-summary.js');
  assert.deepEqual(summarizeReport({
    staff: [{ count: 2 }, { count: 3 }],
    photos: [{ id: 'photo-1' }],
    completedSections: ['effectifs', 'grues'],
  }), { staffCount: 5, teamCount: 2, photoCount: 1, completedCount: 2 });
});

test('un rapport vide ne réutilise pas les chiffres de démonstration', async () => {
  const { summarizeReport } = await import('../src/features/reports/report-summary.js');
  assert.deepEqual(summarizeReport({
    staff: [], photos: [], completedSections: [],
  }), { staffCount: 0, teamCount: 0, photoCount: 0, completedCount: 0 });
});

test('les sections inconnues ou dupliquées ne gonflent pas la complétude', async () => {
  const { summarizeReport } = await import('../src/features/reports/report-summary.js');
  assert.equal(summarizeReport({
    staff: [], photos: [], completedSections: ['effectifs', 'effectifs', 'inconnue'],
  }).completedCount, 1);
});

test('le service démo renvoie des copies indépendantes sans persistance', async () => {
  const { loadHomeData } = await import('../src/services/demo-reports.js');
  const first = await loadHomeData();
  first.report.staff[0].count = 999;
  first.report.completedSections.push('photos');
  const second = await loadHomeData();
  assert.equal(second.report.staff[0].count, 26);
  assert.equal(second.report.completedSections.includes('photos'), false);
  assert.equal(second.mode, 'demo');
});

test('des champs absents ou inconnus ne deviennent pas des zéros ni des totaux partiels', async () => {
  const { summarizeReport, formatReportDate } = await import('../src/features/reports/report-summary.js');
  assert.deepEqual(summarizeReport({}), { staffCount: null, teamCount: null, photoCount: null, completedCount: null });
  assert.equal(summarizeReport({ staff: [{ count: 3 }, { count: null }] }).staffCount, null);
  assert.equal(formatReportDate(undefined), 'Date non fournie');
  assert.equal(formatReportDate('2026-02-30'), 'Date non fournie');
  const { createStaffDraft } = await import('../src/features/reports/staffing.js');
  assert.equal(createStaffDraft([{ id: 'unknown', label: 'Équipe', count: null }])[0].value, '');
  assert.equal(createStaffDraft([{ id: 'zero', label: 'Équipe', count: 0 }])[0].value, '0');
});
