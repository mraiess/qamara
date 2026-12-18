import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatReportDate, reportSections, summarizeReport } from '../features/reports/report-summary.js';

export default function HomePage({ data, canEdit = true, canExport = canEdit, illustrative = true }) {
  const { report, recentReports = [] } = data;
  const summary = summarizeReport(report);
  const completionKnown = Array.isArray(report.completedSections);
  return (
    <div className="home-grid">
        <section className="card hero">
          <div className="row"><span className="small">{canEdit ? 'Rapport du jour' : illustrative ? 'Rapport validé · exemple' : 'Rapport du chantier'}</span><StatusBadge>{report.statusLabel || 'Statut non fourni'}</StatusBadge></div>
          <h2>{formatReportDate(report.date)}</h2>
          <p>{canEdit ? 'Les informations du chantier, réunies dans un seul rapport.' : illustrative ? 'Consultez un exemple fictif en lecture seule, distinct du brouillon Admin.' : 'Consultez les informations autorisées du rapport en lecture seule.'}</p>
          <a className="btn primary" href="#report">{canEdit ? 'Continuer le rapport' : 'Consulter le rapport'}</a>
        </section>
        <div className="two home-summary">
          <section className="stat" aria-label="Effectif du chantier">
            <span>Effectif du chantier</span><strong>{summary.staffCount ?? 'Non renseigné'}</strong><span>{summary.teamCount == null ? 'Équipes non fournies' : `${summary.teamCount} équipes`}</span>
          </section>
          <section className="stat" aria-label="Photos de la journée">
            <span>Photos de la journée</span><strong>{summary.photoCount ?? 'Non renseigné'}</strong>
            <span>{summary.photoCount == null ? 'Galerie non fournie' : summary.photoCount ? illustrative ? 'Ajoutées dans cet aperçu' : 'Photos du rapport' : 'Aucune photo ajoutée'}</span>
          </section>
        </div>
      <div className="home-primary">
        <div className="row"><h2>{canEdit ? 'Préparation du rapport' : 'Sections du rapport'}</h2>{canEdit && <span className="small">{summary.completedCount == null ? 'Complétude non fournie' : `${summary.completedCount} / ${reportSections.length} sections`}</span>}</div>
        <section className="card list-card" aria-label="Sections du rapport">
          {reportSections.map(({ id, label, icon }) => {
            const done = canEdit && completionKnown && report.completedSections.includes(id);
            return (
              <a key={id} className="item" href={id === 'photos' ? '#photos' : `#report/${id}`}>
                <span className="section-icon"><Icon name={icon} /></span>
                <span className="label"><strong>{label}</strong><span className="small">{!canEdit ? 'Consulter' : !completionKnown ? 'Statut non renseigné' : done ? 'Complété' : 'À compléter'}</span></span>
                <span className={done ? 'check' : 'arrow'} aria-hidden="true">{done ? '✓' : <Icon name="arrow" />}</span>
              </a>
            );
          })}
        </section>
        {canEdit && <a className="btn outline" href="#photos"><Icon name="photos" />Ajouter des photos</a>}
        <a className="btn outline report-actions" href="#preview"><Icon name="report" />{canExport ? 'Aperçu du rapport et PDF' : 'Consulter le rapport'}</a>
      </div>
      <div className="home-side">
        <div className="dashboard-entry">
          <a className="btn" href="#dashboard"><Icon name="progress" />Évolution des bâtiments</a>
          <p className="small">Courbes par bloc, villa et phase de construction.</p>
        </div>
        <div className="row"><h2>Rapports récents</h2><a className="link" href="#history">Tout voir</a></div>
        {recentReports.length ? (
          <section className="card list-card" aria-label="Rapports récents">
            {recentReports.map((recent) => (
              <a className="item" href={`#history/${recent.id}`} key={recent.id}>
                <span className="label"><strong>{formatReportDate(recent.date)}</strong><span className="small">Rapport journalier{illustrative ? ' · Exemple' : ''}</span></span>
                <StatusBadge>{recent.statusLabel}</StatusBadge><Icon name="arrow" />
              </a>
            ))}
          </section>
        ) : <p className="card empty">Aucun rapport récent.</p>}
      </div>
    </div>
  );
}
