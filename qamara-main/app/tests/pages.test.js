import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import { createServer } from 'vite';

test('les pages sans données restent utilisables sans faux chiffres, comptes ou sauvegardes', async () => {
  const server = await createServer({
    configFile: false, logLevel: 'silent',
    esbuild: { jsx: 'automatic' },
    server: { middlewareMode: true, hmr: false },
  });
  try {
    for (const [page, expected] of [
      ['ValidationPage', 'Aucun rapport à examiner'],
      ['ExpensesPage', 'Aucune dépense disponible'],
      ['ConcretePage', 'Non renseigné'],
      ['ProgressPage', 'A/B/C'],
      ['LoginPage', 'Se connecter'],
      ['ProfilePage', 'Aucun compte connecté'],
      ['AccountsPage', 'Aucun compte disponible'],
      ['AdministrationPage', 'Administration'],
      ['ServerReportPage', 'Aucun effectif fourni'],
      ['ServerPhotosPage', 'Aucune photo disponible'],
      ['ServerExportsPage', 'Exporter un rapport'],
      ['ServerPreviewPage', 'Aucun rapport à prévisualiser'],
    ]) {
      const { default: Component } = await server.ssrLoadModule(`/src/pages/${page}.jsx`);
      const html = renderToStaticMarkup(createElement(Component));
      assert.ok(html.includes(expected), `${page} : état sans données explicite`);
      assert.equal(html.includes('EMMAKHLI OMAR'), false);
      assert.equal(html.includes('demo-admin'), false);
    }
    const { default: ValidationPage } = await server.ssrLoadModule('/src/pages/ValidationPage.jsx');
    const forbidden = renderToStaticMarkup(createElement(ValidationPage, {
      status: 'forbidden', reports: [{ id: 'private', label: 'Rapport confidentiel', date: '2026-12-05' }],
    }));
    assert.ok(forbidden.includes('Accès non autorisé'));
    assert.equal(forbidden.includes('Rapport confidentiel'), false);
    const error = renderToStaticMarkup(createElement(ValidationPage, { status: 'error' }));
    assert.ok(error.includes('Impossible de charger'));
    const loading = renderToStaticMarkup(createElement(ValidationPage, { status: 'loading' }));
    assert.ok(loading.includes('role="status"'));
    const escaped = renderToStaticMarkup(createElement(ValidationPage, {
      reports: [{ id: 'a', date: '2026-12-05', label: '<script>alert(1)</script>', status: 'submitted' }],
    }));
    assert.ok(escaped.includes('&lt;script&gt;'));
    assert.equal(escaped.includes('<script>'), false);
    const { default: ServerReportPage } = await server.ssrLoadModule('/src/pages/ServerReportPage.jsx');
    const locked = renderToStaticMarkup(createElement(ServerReportPage, {
      report: { id: 'r', locked: true, version: 1, staff: [{ id: 't', label: 'Équipe', count: 0 }] },
      canEdit: true, onSave: async () => ({ ok: true }),
    }));
    assert.ok(locked.includes('Rapport verrouillé'));
    assert.equal(locked.includes('<input'), false, 'Un verrou serveur impose une vraie présentation en lecture seule');
    const { default: HomePage } = await server.ssrLoadModule('/src/pages/HomePage.jsx');
    const incomplete = renderToStaticMarkup(createElement(HomePage, {
      data: { report: {}, recentReports: [] }, canEdit: false, illustrative: false,
    }));
    assert.ok(incomplete.includes('Non renseigné'));
    assert.equal(incomplete.includes('exemple fictif'), false);
  } finally {
    await server.close();
  }
});
