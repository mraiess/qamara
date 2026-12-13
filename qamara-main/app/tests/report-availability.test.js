import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';

test('la lecture vérifie le manifeste et le vrai fichier, pas une page HTML de secours', async () => {
  const { loadProvidedReport } = await import('../src/services/provided-report.js');
  const { providedReport, providedPagePaths } = await import('../src/features/reports/provided-report.js');
  let mode = 'ready';
  const server = createServer((request, response) => {
    if (request.url === '/report-reference.json') {
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify({
        ...providedReport, available: mode !== 'missing', byteLength: 42,
        ...(mode === 'tampered' ? { sha256: 'different' } : {}),
        ...(mode === 'pages' ? { previewPages: providedPagePaths } : {}),
        ...(mode === 'external-pages' ? { previewPages: Array(8).fill('https://invalid.example/page.jpg') } : {}),
      }));
    } else {
      response.setHeader('Content-Type', mode === 'html' ? 'text/html' : 'application/pdf');
      response.setHeader('Content-Length', 42);
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  try {
    const available = await loadProvidedReport(base);
    assert.equal(available.available, true);
    assert.ok(available.url.endsWith('/downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf'));
    mode = 'missing';
    assert.equal((await loadProvidedReport(base)).available, false);
    for (const invalid of ['tampered', 'html']) {
      mode = invalid;
      await assert.rejects(loadProvidedReport(base));
    }
    mode = 'pages';
    const pages = await loadProvidedReport(base);
    assert.equal(pages.previewPages.length, 8);
    assert.equal(pages.previewPages[0], `${base}report-preview/page-1.jpg`);
    mode = 'external-pages';
    assert.deepEqual((await loadProvidedReport(base)).previewPages, []);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
