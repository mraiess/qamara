import assert from 'node:assert/strict';
import test from 'node:test';

test('l’aperçu conserve le détail des catégories et calcule le total chantier', async () => {
  const { buildSessionReport } = await import('../src/features/reports/session-report.js');
  const report = { staff: [
    { id: 'a', label: 'A', categories: [{ id: 'c', label: 'Métier libre', count: 7 }] },
    { id: 'b', label: 'B', categories: [{ id: 'd', label: 'Autre', count: 5 }] },
  ], photos: [] };
  const view = buildSessionReport(report, { grues: { saved: [] }, engins: { saved: [] } });
  assert.equal(view.totalStaff, 12);
  assert.equal(view.staff[0].categories[0].label, 'Métier libre');
  view.staff[0].categories[0].count = 90;
  assert.equal(report.staff[0].categories[0].count, 7);
});

test('l’aperçu lit les équipements conservés, pas les brouillons ni le jeu initial', async () => {
  const { buildSessionReport } = await import('../src/features/reports/session-report.js');
  const report = {
    date: '2026-12-06', statusLabel: 'Brouillon',
    staff: [{ id: 'one', label: 'Équipe démo', count: 5 }],
    equipmentGroups: { grues: [{ designation: 'Ancienne donnée initiale' }] },
    photos: [{ id: 'daily', url: 'blob:daily', caption: 'Photo de chantier' }],
  };
  const groups = {
    grues: { saved: [{ id: 'crane-1', designation: 'Grue conservée', photo: { url: 'blob:crane' } }], draft: [{ designation: 'Brouillon non conservé' }] },
    engins: { saved: [], draft: [] },
  };
  const view = buildSessionReport(report, groups);
  assert.equal(view.groups.grues[0].designation, 'Grue conservée');
  assert.equal(view.totalStaff, 5);
  assert.equal(view.photos.length, 1, 'Ne pas mélanger photos de matériel et photos quotidiennes');
  assert.equal('progress' in view, false, 'Ne pas injecter les courbes synthétiques dans le rapport');
  view.groups.grues[0].designation = 'Modification du modèle de vue';
  assert.equal(groups.grues.saved[0].designation, 'Grue conservée');
});
