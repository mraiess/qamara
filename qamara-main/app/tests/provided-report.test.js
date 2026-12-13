import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('le packaging garde exactement les octets du PDF et annonce sa disponibilité', async () => {
  const { readProvidedReport } = await import('../tools/provided-report-plugin.js');
  const directory = await mkdtemp(join(tmpdir(), 'qamara-report-test-'));
  try {
    const source = join(directory, 'reference.pdf');
    const bytes = Buffer.from('%PDF-1.4\nsynthetic test fixture\n%%EOF\n');
    await writeFile(source, bytes);
    const expected = { fileName: 'reference.pdf', sha256: createHash('sha256').update(bytes).digest('hex'), pages: 8, date: '2026-11-30' };
    const result = await readProvidedReport(source, expected);
    assert.equal(result.manifest.available, true);
    assert.equal(result.manifest.byteLength, bytes.length);
    assert.deepEqual(result.bytes, await readFile(source));
    assert.equal(JSON.stringify(result.manifest).includes(directory), false, 'Ne jamais exposer le chemin privé');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('un PDF absent ou différent ne devient pas un faux téléchargement disponible', async () => {
  const { readProvidedReport } = await import('../tools/provided-report-plugin.js');
  const directory = await mkdtemp(join(tmpdir(), 'qamara-report-test-'));
  try {
    const expected = { fileName: 'reference.pdf', sha256: 'expected-hash', pages: 8, date: '2026-11-30' };
    const source = join(directory, 'reference.pdf');
    assert.equal((await readProvidedReport(source, expected)).manifest.available, false);
    await writeFile(source, '%PDF-1.4\nwrong file');
    const different = await readProvidedReport(source, expected);
    assert.equal(different.manifest.available, false);
    assert.equal(different.bytes, null);
    assert.equal(different.manifest.reason, 'mismatch');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
