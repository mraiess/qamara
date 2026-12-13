import { useEffect, useState } from 'react';
import Button from './Button.jsx';
import { loadProvidedReport } from '../services/provided-report.js';
import { providedReport } from '../features/reports/provided-report.js';

export default function ProvidedReportPanel({ showPreview = false }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'loading' });
  const [containerLoaded, setContainerLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setResult({ status: 'loading' });
    setContainerLoaded(false);
    const base = new URL(import.meta.env.BASE_URL, window.location.href);
    loadProvidedReport(base, { signal: controller.signal }).then(
      (report) => !controller.signal.aborted && setResult({ status: report.available ? 'ready' : 'unavailable', report }),
      () => !controller.signal.aborted && setResult({ status: 'error' }),
    );
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="card provided-report" aria-label="PDF fourni">
      <h2>PDF fourni · 30 novembre 2026 · 8 pages</h2>
      <p className="notice">« Générer le rapport PDF » télécharge le document fourni, inchangé.
        <strong> Ce fichier fixe ne reprend pas les modifications locales.</strong> Il ne s’agit pas d’une génération serveur.</p>
      <p className="small">Document de référence : les états historiques du matériel ne confirment pas sa situation actuelle.</p>
      {result.status === 'loading' ? <p role="status">Vérification du PDF fourni…</p>
        : result.status !== 'ready' ? (
          <div role={result.status === 'error' ? 'alert' : 'status'}>
            <p>{result.status === 'error'
              ? 'Impossible de vérifier le téléchargement. Réessayez ou vérifiez les fichiers du build.'
              : 'PDF de référence absent ou différent du document attendu. Aucun fichier de remplacement n’est proposé.'}</p>
            <Button disabled>PDF indisponible</Button>
            <Button onClick={() => setAttempt((value) => value + 1)}>Réessayer la vérification du PDF</Button>
          </div>
        ) : (
          <>
            <div className="stack">
              <a className="btn primary" href={result.report.url} download={providedReport.fileName}
                data-provided-pdf-download>Générer le rapport PDF</a>
              <a className="btn outline" href={result.report.url} target="_blank" rel="noopener noreferrer">Ouvrir le PDF fourni dans un nouvel onglet</a>
            </div>
            {showPreview && (
              <>
                {result.report.previewPages.length ? (
                  <>
                    <p className="small">Huit pages rendues depuis le PDF fourni. Pour le texte sélectionnable et le zoom PDF, utilisez « Ouvrir le PDF ».</p>
                    <ol className="provided-pdf-pages" aria-label="Pages du PDF fourni">
                      {result.report.previewPages.map((url, index) => (
                        <li key={url}>
                          <p className="small">Page {index + 1} / {providedReport.pages} · PDF fourni</p>
                          <img src={url} alt={`Page ${index + 1} du rapport QAMARA fourni, 30 novembre 2026`}
                            width="990" height="1400" loading={index === 0 ? 'eager' : 'lazy'}
                            onError={(event) => {
                              event.currentTarget.hidden = true;
                              event.currentTarget.nextElementSibling.hidden = false;
                            }} />
                          <p className="notice" role="status" hidden>Page indisponible dans cette copie. Utilisez le lien vers le PDF original.</p>
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <>
                    <p className="small">Aperçu image non installé. Votre navigateur peut afficher le PDF ci-dessous ; sinon utilisez « Ouvrir le PDF ».</p>
                    {!containerLoaded && <p role="status" className="small">Chargement du lecteur du navigateur…</p>}
                    <iframe className="provided-pdf-frame" title="PDF fourni — rapport QAMARA du 30 novembre 2026"
                      src={`${result.report.url}#view=FitH`} onLoad={() => setContainerLoaded(true)}
                      data-container-loaded={containerLoaded ? 'true' : 'false'} />
                  </>
                )}
              </>
            )}
          </>
        )}
    </section>
  );
}
