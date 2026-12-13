import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { providedPagePaths, providedReport, providedReportPath } from '../src/features/reports/provided-report.js';

const runFile = promisify(execFile);

async function preparePagePreviews(source) {
  // Cache privé dérivé du PDF exact, jamais placé sous src/ ni commité.
  // Poppler est optionnel : sans pdftoppm, le lecteur PDF natif reste le fallback.
  const directory = fileURLToPath(new URL(`../.local/report-preview/${providedReport.sha256}/`, import.meta.url));
  const readPages = () => Promise.all(providedPagePaths.map((_, index) => readFile(`${directory}/page-${index + 1}.jpg`)));
  try {
    return await readPages();
  } catch {
    try {
      await mkdir(directory, { recursive: true });
      await runFile('pdftoppm', [
        '-f', '1', '-l', String(providedReport.pages), '-jpeg', '-scale-to', '1400',
        '-jpegopt', 'quality=86,optimize=y', source, `${directory}/page`,
      ], { timeout: 60000, maxBuffer: 1024 * 1024 });
      return await readPages();
    } catch {
      return [];
    }
  }
}

/** Lit sans modifier l'original. Un fichier absent/différent reste indisponible.
 * Le manifeste ne contient jamais de chemin absolu du poste du développeur.
 */
export async function readProvidedReport(source, expected = providedReport) {
  try {
    const bytes = await readFile(source);
    if (createHash('sha256').update(bytes).digest('hex') !== expected.sha256) {
      return { manifest: { ...expected, available: false, reason: 'mismatch' }, bytes: null };
    }
    return { manifest: { ...expected, available: true, byteLength: bytes.length }, bytes };
  } catch (error) {
    return { manifest: { ...expected, available: false, reason: error.code === 'ENOENT' ? 'missing' : 'unreadable' }, bytes: null };
  }
}

export function providedReportPlugin(source) {
  let previews;
  async function assets() {
    const report = await readProvidedReport(source);
    const pages = report.bytes ? await (previews ??= preparePagePreviews(source)) : [];
    return { ...report, pages, manifest: { ...report.manifest, previewPages: pages.length === providedReport.pages ? providedPagePaths : [] } };
  }
  return {
    name: 'qamara-provided-report',
    configureServer(server) {
      // Démo privée sur le serveur Vite local, pas un endpoint Laravel autorisé.
      server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url || '/', 'http://localhost').pathname;
        const pageIndex = providedPagePaths.indexOf(path.slice(1));
        if (!['/report-reference.json', `/${providedReportPath}`].includes(path) && pageIndex === -1) return next();
        if (!['GET', 'HEAD'].includes(request.method)) {
          response.writeHead(405, { Allow: 'GET, HEAD' });
          return response.end();
        }
        const { manifest, bytes, pages } = await assets();
        const isManifest = path === '/report-reference.json';
        const content = isManifest ? Buffer.from(JSON.stringify(manifest)) : pageIndex >= 0 ? pages[pageIndex] : bytes;
        if (!content) {
          response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          return response.end('PDF de référence indisponible.');
        }
        response.writeHead(200, {
          'Content-Type': isManifest ? 'application/json; charset=utf-8' : pageIndex >= 0 ? 'image/jpeg' : 'application/pdf',
          'Content-Length': content.length,
          'Cache-Control': 'no-store',
        });
        response.end(request.method === 'HEAD' ? undefined : content);
      });
    },
    async generateBundle() {
      const { manifest, bytes, pages } = await assets();
      this.emitFile({ type: 'asset', fileName: 'report-reference.json', source: JSON.stringify(manifest) });
      if (bytes) {
        // Le build est autonome ; les octets sont copiés, pas recompressés ni régénérés.
        this.emitFile({ type: 'asset', fileName: providedReportPath, source: bytes });
        pages.forEach((page, index) => this.emitFile({ type: 'asset', fileName: providedPagePaths[index], source: page }));
      } else {
        this.warn('PDF fourni absent ou non conforme : téléchargement désactivé dans ce build.');
      }
    },
  };
}
