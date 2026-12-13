import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { build } from 'vite';

test('le build production exclut les comptes fictifs, les données et le PDF privé de développement', async () => {
  const directory = await mkdtemp('/tmp/opencode/qamara-production-');
  try {
    await build({ mode: 'production', logLevel: 'silent', build: { outDir: directory } });
    const files = await readdir(directory, { recursive: true });
    assert.equal(files.includes('report-reference.json'), false, 'Pas de manifeste du PDF privé en production');
    assert.equal(files.some((file) => /\.(pdf|jpg)$/.test(file)), false);
    const scripts = await Promise.all(files.filter((file) => file.endsWith('.js'))
      .map((file) => readFile(join(directory, file), 'utf8')));
    const code = scripts.join('\n');
    for (const fixture of ['demo-responsable', 'demo-validated-report', 'EMMAKHLI OMAR', 'Choisir un parcours de démonstration', 'ui-test-user', 'window.qamaraTest']) {
      assert.equal(code.includes(fixture), false, `Fixture exclue : ${fixture}`);
    }
    assert.ok(code.includes('Serveur non raccordé'), 'Le frontend reste consultable sans faux compte connecté');
    assert.ok(code.includes('Validation des rapports'), 'Les pages font partie du build production');
    assert.ok(code.includes('Aucune dépense disponible'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
