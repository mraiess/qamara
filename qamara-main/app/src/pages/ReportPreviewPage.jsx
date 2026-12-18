import ProvidedReportPanel from '../components/ProvidedReportPanel.jsx';
import SessionReport from '../components/SessionReport.jsx';

export default function ReportPreviewPage({ report, mode, hasDrafts, readOnly = false }) {
  const session = mode === 'session' || readOnly;
  return (
    <div className="report-preview-page">
      {!readOnly && <nav className="strip report-mode-navigation" aria-label="Mode de l’aperçu">
        <a href="#preview" className={!session ? 'selected' : undefined} aria-current={!session ? 'page' : undefined}>PDF fourni · Référence</a>
        <a href="#preview/session" className={session ? 'selected' : undefined} aria-current={session ? 'page' : undefined}>{readOnly ? 'Exemple validé · Lecture seule' : 'Données de cette session'}</a>
      </nav>}
      <div className="row report-links">
        <a className="link" href="#report">{readOnly ? 'Retour au rapport' : 'Retour à la saisie'}</a>
        {!readOnly && <a className="link" href="#exports">PDF et Excel</a>}
      </div>
      {session && hasDrafts && <p className="notice" role="status">Des modifications ne sont pas conservées. Cet aperçu affiche uniquement les dernières valeurs conservées, sans enregistrer les brouillons.</p>}
      {session && <SessionReport report={report} />}
      {!readOnly && <ProvidedReportPanel showPreview={!session} />}
    </div>
  );
}
