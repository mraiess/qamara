import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import DataState from '../components/DataState.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { filterReviewReports, reviewStatuses } from '../features/reports/review.js';
import { formatReportDate } from '../features/reports/report-summary.js';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ValidationPage({ reports = [], status = 'ready', selectedId, canValidate = false, onDecision, onRetry }) {
  const [filters, setFilters] = useState({ date: '', status: '', search: '' });
  const [decision, setDecision] = useState(null);
  const [comment, setComment] = useState('');
  const dialog = useRef(null);
  const action = useServerAction();
  const selected = reports.find(({ id }) => id === selectedId);
  const rows = filterReviewReports(reports, filters);
  const changeFilter = (key, value) => setFilters((previous) => ({ ...previous, [key]: value }));

  function ask(next) {
    if (!canValidate || !onDecision || !selected?.content || selected.version == null || selected.status !== 'submitted' || action.busy) return;
    setDecision(next);
    dialog.current.showModal();
  }
  return <DataState status={status} onRetry={onRetry}>
    <div className="page-heading"><h2>Validation des rapports</h2><p>Examiner le contenu avant toute décision.</p></div>
    <MissingDataNotice>Les rapports, leur version, les critères de complétude et l’autorité de validation doivent être fournis par Laravel.
      Les statuts de ce filtre sont une proposition d’interface. Aucun rapport n’est validé localement.</MissingDataNotice>
    {selectedId ? selected ? <>
      <a className="link" href="#validation">‹ Retour à la liste</a>
      <section className="card" data-review-detail>
        <div className="row"><h3>{formatReportDate(selected.date)}</h3><StatusBadge>{reviewStatuses[selected.status] || selected.statusLabel || 'Statut non fourni'}</StatusBadge></div>
        <p>{selected.label || 'Rapport journalier'}</p>
        <dl className="account-summary"><dt>Version</dt><dd>{selected.version ?? 'Non fournie'}</dd>
          <dt>Auteur</dt><dd>{selected.author || 'Non fourni'}</dd></dl>
        {selected.content || <p className="empty">Contenu du rapport non fourni. Les métadonnées seules ne permettent pas de le valider.</p>}
        <label className="field"><span>Commentaire de la décision</span>
          <textarea value={comment} onChange={(event) => setComment(event.target.value)} disabled={action.busy} rows={3} />
        </label>
        <div className="page-actions">
          <Button variant="primary" disabled={!canValidate || !onDecision || !selected.content || selected.version == null || action.busy || selected.status !== 'submitted'} onClick={() => ask('validate')}>Valider le rapport</Button>
          <Button disabled={!canValidate || !onDecision || !selected.content || selected.version == null || action.busy || selected.status !== 'submitted'} onClick={() => ask('reject')}>Demander une correction</Button>
        </div>
        <p className="small">Une décision nécessite le contenu complet, la version et l’autorisation serveur. Un rapport validé ne peut pas être modifié ici.</p>
        <p role={action.success ? 'status' : 'alert'} className="form-feedback">{action.message}</p>
      </section>
      <dialog className="confirm-dialog" ref={dialog} aria-labelledby="review-confirm-title">
        <h2 id="review-confirm-title">{decision === 'validate' ? 'Confirmer la validation ?' : 'Confirmer la demande de correction ?'}</h2>
        <p>Cette décision sera soumise au serveur pour ce rapport et cette version uniquement.</p>
        <div className="page-actions"><Button autoFocus onClick={() => dialog.current.close()}>Annuler</Button>
          <Button variant="primary" onClick={async () => {
            dialog.current.close();
            if (!canValidate || !onDecision || selected.status !== 'submitted' || action.busy) return;
            await action.run(() => onDecision({ reportId: selected.id, expectedVersion: selected.version, decision, comment }), null, 'Décision confirmée par le serveur.');
          }}>Confirmer</Button></div>
      </dialog>
    </> : <section className="card"><h3>Rapport introuvable</h3><p>Ce rapport n’est pas disponible dans les données autorisées.</p><a href="#validation">Retour à la liste</a></section>
      : <>
        <div className="filter-grid">
          <label className="field"><span>Rechercher un rapport</span><input type="search" value={filters.search} onChange={(event) => changeFilter('search', event.target.value)} /></label>
          <label className="field"><span>Date du rapport</span><input type="date" value={filters.date} onChange={(event) => changeFilter('date', event.target.value)} /></label>
          <label className="field"><span>Statut</span><select value={filters.status} onChange={(event) => changeFilter('status', event.target.value)}>
            <option value="">Tous les statuts</option>{Object.entries(reviewStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
        </div>
        <p role="status" className="small">{rows.length} rapport(s) affiché(s)</p>
        <section className="card list-card" aria-label="Rapports à examiner">
          {rows.length ? rows.map((report) => <a className="item" href={`#validation/${encodeURIComponent(report.id)}`} key={report.id}>
            <span className="label"><strong>{formatReportDate(report.date)}</strong><span>{report.label || 'Rapport journalier'}</span></span>
            <StatusBadge>{reviewStatuses[report.status] || report.statusLabel || 'Non fourni'}</StatusBadge>
          </a>) : <div className="empty"><h3>Aucun rapport à examiner</h3><p>{reports.length ? 'Aucun résultat pour ces filtres.' : 'La liste sera affichée lorsque les rapports autorisés seront disponibles.'}</p></div>}
        </section>
      </>}
  </DataState>;
}
