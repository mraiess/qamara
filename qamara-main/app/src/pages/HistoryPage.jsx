import { useState } from 'react';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatReportDate } from '../features/reports/report-summary.js';
import { filterReports } from '../features/reports/history.js';

export default function HistoryPage({ reports = [], selectedId, illustrative = true }) {
  const [date, setDate] = useState('');
  const selected = reports.find(({ id }) => id === selectedId);
  if (selectedId) {
    return (
      <section className="card">
        <h2>{selected ? formatReportDate(selected.date) : 'Rapport introuvable'}</h2>
        {selected && <StatusBadge>{selected.statusLabel}</StatusBadge>}
        <p>{selected
          ? illustrative ? 'Exemple historique : seules la date et le statut sont disponibles dans ce jeu de démonstration.' : 'Date et statut du rapport fournis par le serveur.'
          : 'Ce rapport ne figure pas dans les données disponibles.'}</p>
        <p className="notice">Le rapport du jour n’est pas recopié comme un faux historique. Le contenu et les exports de cette date seront fournis par Laravel.</p>
        <a className="btn outline" href="#history">Retour à l’historique</a>
      </section>
    );
  }
  const filtered = filterReports(reports, date);
  return (
    <>
      <p className="notice">{illustrative ? 'Historique de démonstration · Aucun accès à des rapports réels.' : 'Les rapports autorisés, leurs révisions et leur contenu doivent être fournis par le serveur.'}</p>
      <label className="field"><span>Rechercher par date</span>
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      {date && <Button onClick={() => setDate('')}>Afficher toutes les dates</Button>}
      <p role="status" className="small">{filtered.length} rapport(s){illustrative ? ' de démonstration' : ''}</p>
      <section className="card list-card" aria-label="Rapports disponibles">
        {filtered.length ? filtered.map((report) => (
          <a className="item" href={`#history/${report.id}`} key={report.id}>
            <span className="label"><strong>{formatReportDate(report.date)}</strong><span className="small">Rapport journalier{illustrative ? ' · Exemple' : ''}</span></span>
            <StatusBadge>{report.statusLabel}</StatusBadge><Icon name="arrow" />
          </a>
        )) : <p className="empty">{illustrative ? 'Aucun rapport de démonstration à cette date.' : 'Aucun rapport disponible pour cette sélection.'}</p>}
      </section>
    </>
  );
}
