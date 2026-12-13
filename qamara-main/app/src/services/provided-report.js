import { providedPagePaths, providedReport, providedReportPath } from '../features/reports/provided-report.js';

/** Contrôle de disponibilité du fichier statique de démo.
 * Pas un export serveur, pas une autorisation et pas un hash calculé dans le navigateur.
 * L'intégrité des octets est vérifiée au packaging ; le client vérifie le manifeste
 * et évite de proposer un fichier absent ou une page HTML de fallback SPA.
 */
export async function loadProvidedReport(baseUrl, { signal } = {}) {
  const response = await fetch(new URL('report-reference.json', baseUrl), { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Impossible de vérifier le PDF fourni.');
  const manifest = await response.json();
  if (manifest.available === false) return { available: false, reason: manifest.reason || 'missing' };
  if (manifest.available !== true || !Object.entries(providedReport).every(([key, value]) => manifest[key] === value)
    || !Number.isSafeInteger(manifest.byteLength) || manifest.byteLength <= 0) {
    throw new Error('Le manifeste du PDF ne correspond pas au document prévu.');
  }
  const url = new URL(providedReportPath, baseUrl).href;
  const file = await fetch(url, { method: 'HEAD', signal, cache: 'no-store' });
  const length = file.headers.get('Content-Length');
  if (!file.ok || !file.headers.get('Content-Type')?.toLowerCase().startsWith('application/pdf')
    || (length !== null && Number(length) !== manifest.byteLength)) {
    throw new Error('Le PDF fourni est indisponible dans cette copie.');
  }
  // N'accepter que les pages connues du build, jamais des URL arbitraires du manifeste.
  const previewPages = Array.isArray(manifest.previewPages) && manifest.previewPages.length === providedPagePaths.length
    && manifest.previewPages.every((path, index) => path === providedPagePaths[index])
    ? providedPagePaths.map((path) => new URL(path, baseUrl).href) : [];
  return { ...manifest, url, previewPages };
}
