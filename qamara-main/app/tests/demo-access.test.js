import assert from 'node:assert/strict';
import test from 'node:test';

test('les parcours de démo distinguent édition, lecture seule et accès aux simulations SuperAdmin', async () => {
  const { createDemoIdentity, demoIdentityReducer, getDemoCapabilities } = await import('../src/features/demo-access/demo-access.js');
  const initial = createDemoIdentity();
  assert.equal(getDemoCapabilities(initial).canEdit, true);
  assert.equal(getDemoCapabilities(initial).canActAs, false);
  const reader = demoIdentityReducer(initial, { type: 'choose-role', role: 'Responsable' });
  assert.equal(getDemoCapabilities(reader).canEdit, false);
  const owner = demoIdentityReducer(reader, { type: 'choose-role', role: 'SuperAdmin' });
  assert.equal(getDemoCapabilities(owner).canActAs, true);
  assert.equal(getDemoCapabilities({ role: 'inconnu', targetId: null }).canEdit, false);
});

test('agir en tant que Responsable limite le parcours et revenir restaure le SuperAdmin', async () => {
  const { createDemoIdentity, demoIdentityReducer, getDemoCapabilities } = await import('../src/features/demo-access/demo-access.js');
  const owner = demoIdentityReducer(createDemoIdentity(), { type: 'choose-role', role: 'SuperAdmin' });
  const acting = demoIdentityReducer(owner, { type: 'start-support', targetId: 'demo-responsable' });
  assert.equal(acting.role, 'SuperAdmin', 'L’acteur initial reste distinct du rôle effectif');
  assert.equal(getDemoCapabilities(acting).effectiveRole, 'Responsable');
  assert.equal(getDemoCapabilities(acting).canEdit, false);
  assert.equal(getDemoCapabilities(acting).canActAs, false);
  const returned = demoIdentityReducer(acting, { type: 'end-support' });
  assert.equal(returned.targetId, null);
  assert.equal(getDemoCapabilities(returned).effectiveRole, 'SuperAdmin');
});

test('pas de support depuis Admin, de cible inconnue, de support imbriqué ou de changement de rôle pendant le support', async () => {
  const { createDemoIdentity, demoIdentityReducer } = await import('../src/features/demo-access/demo-access.js');
  const admin = createDemoIdentity();
  assert.deepEqual(demoIdentityReducer(admin, { type: 'start-support', targetId: 'demo-responsable' }), admin);
  assert.deepEqual(demoIdentityReducer(admin, { type: 'choose-role', role: 'inconnu' }), admin);
  const owner = demoIdentityReducer(admin, { type: 'choose-role', role: 'SuperAdmin' });
  assert.deepEqual(demoIdentityReducer(owner, { type: 'start-support', targetId: 'demo-superadmin' }), owner);
  const acting = demoIdentityReducer(owner, { type: 'start-support', targetId: 'demo-admin' });
  assert.deepEqual(demoIdentityReducer(acting, { type: 'start-support', targetId: 'demo-responsable' }), acting);
  assert.deepEqual(demoIdentityReducer(acting, { type: 'choose-role', role: 'SuperAdmin' }), acting);
});

test('chaque changement de parcours invalide les opérations asynchrones commencées dans le précédent', async () => {
  const { createDemoIdentity, demoIdentityReducer } = await import('../src/features/demo-access/demo-access.js');
  const initial = createDemoIdentity();
  const reader = demoIdentityReducer(initial, { type: 'choose-role', role: 'Responsable' });
  const returned = demoIdentityReducer(reader, { type: 'choose-role', role: 'Admin' });
  assert.equal(reader.epoch, initial.epoch + 1);
  assert.equal(returned.epoch, initial.epoch + 2);
  assert.equal(demoIdentityReducer(returned, { type: 'choose-role', role: 'Admin' }).epoch, returned.epoch);
});

test('Responsable ne reçoit pas le brouillon Admin : il consulte un exemple validé indépendant', async () => {
  const { createDemoIdentity, demoIdentityReducer, visibleDemoReport } = await import('../src/features/demo-access/demo-access.js');
  const { loadHomeData } = await import('../src/services/demo-reports.js');
  const data = await loadHomeData();
  data.report.staff[0].count = 999;
  data.report.equipmentGroups.grues[0].operator = 'Brouillon Admin';
  const reader = demoIdentityReducer(createDemoIdentity(), { type: 'choose-role', role: 'Responsable' });
  const report = visibleDemoReport(data, reader);
  assert.equal(report.id, 'demo-validated-report');
  assert.equal(report.staff[0].count, 26);
  assert.equal(report.equipmentGroups.grues[0].operator, '');
  assert.equal(visibleDemoReport({ report: data.report }, reader), undefined, 'Aucun repli vers un brouillon si le jeu Responsable est absent');
});
