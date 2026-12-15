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
      ['ProgressPage', 'Aucun bâtiment disponible'],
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
    const { default: LoginPage } = await server.ssrLoadModule('/src/pages/LoginPage.jsx');
    const login = renderToStaticMarkup(createElement(LoginPage));
    assert.ok(login.includes('alt="SBTH Construction"'), 'Le formulaire utilise le logo fourni, pas un mot-symbole reconstruit');
    assert.ok(login.includes('class="password-toggle"'));
    assert.ok(login.includes('aria-controls="login-password"'));
    assert.ok(login.includes('aria-label="Afficher le mot de passe"'));
    assert.ok(login.includes('class="login-brand"'), 'La marque occupe un panneau séparé');
    assert.ok(login.includes('class="login-logo-frame"'), 'Le logo inchangé possède un entourage visuel propre à Connexion');
    assert.ok(login.includes('Centralisez le suivi, la gestion et les opérations de votre chantier QAMARA.'));
    assert.ok(login.includes('SBTH Construction · Espace professionnel'));
    assert.equal((login.match(/alt="SBTH Construction"/g) || []).length, 1, 'Un seul logo original, sans duplication côté formulaire');
    assert.ok(login.includes('id="login-title"'));
    const { default: AppShell } = await server.ssrLoadModule('/src/layouts/AppShell.jsx');
    for (const development of [false, true]) {
      const auth = renderToStaticMarkup(createElement(AppShell, { route: 'login', title: 'Connexion', development }, createElement(LoginPage)));
      assert.equal(auth.includes('<nav'), false, 'Connexion sans navigation desktop ni mobile');
      assert.equal(auth.includes('class="site-header"'), false, 'Connexion sans en-tête de compte');
      assert.ok(auth.includes('class="login-main"'));
      assert.ok(auth.includes('id="login-password"'));
    }
    const shell = renderToStaticMarkup(createElement(AppShell, { route: 'home', title: 'Accueil', development: false }));
    assert.ok(shell.includes('alt="SBTH Construction"'), 'Le même logo est disponible dans l’en-tête partagé');
    assert.ok(shell.includes('class="site-header"'));
    assert.equal(shell.includes('class="phone desktop-preview"'), false, 'Le site ne doit pas être placé dans un cadre de prototype');
    assert.equal(shell.includes('class="desktop-note"'), false);
    assert.equal(shell.includes('class="prototype"'), false);
    assert.equal(shell.includes('/home/is4ko/Downloads'), false);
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
    const editableEmpty = renderToStaticMarkup(createElement(ServerReportPage, {
      report: { id: 'r', locked: false, version: 1, staff: [] }, canEdit: true,
    }));
    assert.ok(editableEmpty.includes('Ajouter une équipe'), 'Un rapport vide autorisé permet de créer sa première équipe');
    assert.ok(editableEmpty.includes('Service de sauvegarde non fourni'));
    const legacyEditor = renderToStaticMarkup(createElement(ServerReportPage, {
      report: { id: 'r', locked: false, version: 1, staff: [{ id: 't', label: 'Ancienne équipe', count: 12 }] }, canEdit: true,
    }));
    assert.ok(legacyEditor.includes('Détailler par catégories'));
    for (const [section, label] of [['grues', 'Ajouter une grue'], ['engins', 'Ajouter un engin']]) {
      const html = renderToStaticMarkup(createElement(ServerReportPage, {
        section, report: { id: 'r', locked: false, version: 1, equipmentGroups: {} }, canEdit: true,
      }));
      assert.ok(html.includes(label));
    }
    const unknownSection = renderToStaticMarkup(createElement(ServerReportPage, {
      section: 'inconnu', report: { id: 'r', locked: false, version: 1 }, canEdit: true,
    }));
    assert.equal(unknownSection.includes('Ajouter un engin'), false);
    const locked = renderToStaticMarkup(createElement(ServerReportPage, {
      report: { id: 'r', locked: true, version: 1, staff: [{ id: 't', label: 'Équipe', count: 0 }] },
      canEdit: true, onSave: async () => ({ ok: true }),
    }));
    assert.ok(locked.includes('Rapport verrouillé'));
    assert.equal(locked.includes('<input'), false, 'Un verrou serveur impose une vraie présentation en lecture seule');
    const { default: ServerPreviewPage } = await server.ssrLoadModule('/src/pages/ServerPreviewPage.jsx');
    const detailedPreview = renderToStaticMarkup(createElement(ServerPreviewPage, {
      report: { date: '2026-12-05', staff: [
        { id: 'a', label: 'Équipe libre', categories: [{ id: 'c', label: 'Maçons libres', count: 7 }] },
        { id: 'b', label: 'Équipe B', categories: [{ id: 'd', label: 'Aides', count: 5 }] },
      ] },
    }));
    assert.ok(detailedPreview.includes('Maçons libres'));
    assert.match(detailedPreview, /data-session-staff-total="[^"]*">12/);
    const { default: HomePage } = await server.ssrLoadModule('/src/pages/HomePage.jsx');
    const { default: ServerPhotosPage } = await server.ssrLoadModule('/src/pages/ServerPhotosPage.jsx');
    const { default: PhotosPage } = await server.ssrLoadModule('/src/pages/PhotosPage.jsx');
    for (const [Component, props] of [
      [ServerPhotosPage, { canEdit: true, onUpload: async () => ({ ok: true }) }],
      [PhotosPage, { photos: [], onImport: async () => ({ added: 0, errors: [] }) }],
    ]) {
      const desktop = renderToStaticMarkup(createElement(Component, props));
      assert.ok(desktop.includes('Importer des photos'));
      assert.equal(desktop.includes('Prendre une photo'), false, 'Pas de capture sur desktop');
      assert.equal(desktop.includes('capture='), false);
    }
    const incomplete = renderToStaticMarkup(createElement(HomePage, {
      data: { report: {}, recentReports: [] }, canEdit: false, illustrative: false,
    }));
    assert.ok(incomplete.includes('Non renseigné'));
    assert.equal(incomplete.includes('exemple fictif'), false);
    for (const completedSections of [undefined, null, {}]) {
      const unknown = renderToStaticMarkup(createElement(HomePage, {
        data: { report: { completedSections }, recentReports: [] }, canEdit: true, illustrative: false,
      }));
      assert.equal((unknown.match(/Statut non renseigné/g) || []).length, 6);
      assert.equal(unknown.includes('À compléter'), false, 'Une complétude absente ne signifie pas incomplet');
      assert.ok(unknown.indexOf('aria-label="Effectif du chantier"') < unknown.indexOf('aria-label="Sections du rapport"'), 'Les indicateurs précèdent la longue liste, aussi dans l’ordre de lecture');
    }
    const known = renderToStaticMarkup(createElement(HomePage, {
      data: { report: { completedSections: ['effectifs'] } }, canEdit: true, illustrative: false,
    }));
    assert.equal((known.match(/À compléter/g) || []).length, 5);
    assert.equal((known.match(/>Complété</g) || []).length, 1);
    assert.equal(known.includes('Statut non renseigné'), false);
    assert.equal(incomplete.includes('Ajouter des photos'), false);
    assert.equal(incomplete.includes('À compléter'), false);
    const { default: ProgressPage } = await server.ssrLoadModule('/src/pages/ProgressPage.jsx');
    for (const [type, count] of [['bloc', 9], ['villa', 5]]) {
      const html = renderToStaticMarkup(createElement(ProgressPage, {
        units: [{ id: 'u', label: 'Unité de contrôle', type }],
        initialWorkspace: { selectedId: 'u', search: '', type: 'all', showDetail: true, drafts: {} },
        observations: [{ unitId: 'u', stageId: 'foundation', value: 0 }],
        report: { id: 'r', version: 1, locked: true }, canEdit: true,
      }));
      assert.equal((html.match(/<dt>/g) || []).length, count);
      assert.ok(html.includes('0 %'));
      assert.ok(html.includes('Non renseigné'));
      assert.equal(html.includes('data-progress-form'), false);
      assert.ok(html.includes('Rapport verrouillé'));
    }
  } finally {
    await server.close();
  }
});
