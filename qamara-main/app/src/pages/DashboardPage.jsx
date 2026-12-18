import { useState } from 'react';
import { formatReportDate } from '../features/reports/report-summary.js';
import { splitHistorySegments } from '../features/reports/progress-history.js';

const y = (value) => 212 - value * 1.96;

export default function DashboardPage({ selection, onSelect, units = [], stages = [], rows = [], illustrative = false }) {
  const [activePoint, setActivePoint] = useState(null);
  const x = (index) => 40 + index * 600 / Math.max(1, rows.length - 1);
  const segments = splitHistorySegments(rows);
  const unit = units[selection.unit];
  const stage = stages[selection.stage];
  const selected = activePoint === null ? null : rows[activePoint];
  const title = `Évolution de ${stage} pour ${unit}`;

  function changeSelection(key, value) {
    setActivePoint(null);
    onSelect({ ...selection, [key]: Number(value) });
  }

  if (!units.length || !stages.length) return <section className="card">
    <h2>Évolution du chantier</h2><p className="empty">Aucun historique d’avancement disponible.</p>
    <p className="notice">Unités, phases et observations datées à fournir. Une absence de relevé n’est jamais remplacée par zéro ni par une courbe fictive.</p>
    <a className="btn outline" href="#report/avancement">Ouvrir l’avancement</a>
  </section>;

  return (
    <section className="dashboard">
      <p className="section-label">Avancement des structures au fil des rapports</p>
      <p className="notice">{illustrative && <><strong>Historique illustratif, pas des rapports réels.</strong><br />Sept dates synthétiques reprises du preview. </>}Aucun pourcentage global n’est calculé.</p>
      <div className="dashboard-grid">
        <section className="card chart-controls">
          <h2>Choisir une courbe</h2>
          <p className="small">Une unité et une phase à la fois.</p>
          <label className="field"><span>Bloc ou villa</span>
            <select aria-label="Bloc ou villa du graphique" value={selection.unit} onChange={(event) => changeSelection('unit', event.target.value)}>
              {units.map((name, index) => <option key={name} value={index}>{name}</option>)}
            </select>
          </label>
          <label className="field"><span>Phase de construction</span>
            <select aria-label="Phase du graphique" value={selection.stage} onChange={(event) => changeSelection('stage', event.target.value)}>
              {stages.map((name, index) => <option key={name} value={index}>{name}</option>)}
            </select>
          </label>
          {rows.length > 0 && <p className="small">Du {formatReportDate(rows[0].date)}<br />au {formatReportDate(rows.at(-1).date)}</p>}
          <a className="btn outline" href="#report/avancement">Ouvrir les détails du bâtiment</a>
          <p className="small">Ouvrir la liste des bâtiments et le détail de leurs phases.</p>
        </section>
        {!rows.length ? <section className="card empty"><h2>Aucun historique d’avancement disponible.</h2><p>Choisissez une autre unité ou phase. Aucune valeur manquante n’est remplacée par zéro.</p></section> : <section className="card chart-card">
          <div className="chart-heading"><h2 className="plot-title">{unit}</h2><span className="small">{stage} · Évolution en %</span></div>
          <div className="chart-current">{rows.at(-1).value == null ? 'Non renseigné' : `${rows.at(-1).value} %`}</div>
          <span className="small">{illustrative ? 'Dernière valeur de démonstration' : 'Dernière observation fournie'}</span>
          <svg className="plot" viewBox="0 0 680 260" role="group" aria-labelledby="plot-title plot-description">
            <title id="plot-title">{title}</title>
            <desc id="plot-description">Axe de 0 à 100 pour cent. Une valeur absente interrompt la courbe. Chaque point est accessible au clavier ; le tableau contient les mêmes valeurs.</desc>
            {[0, 25, 50, 75, 100].map((value) => <g key={value}>
              <line x1="40" y1={y(value)} x2="640" y2={y(value)} stroke="var(--color-line)" />
              <text x="0" y={y(value) + 4}>{value} %</text>
            </g>)}
            {rows.map((row, index) => index % 2 === 0 && (
              <text key={row.date} x={x(index)} y="237" textAnchor="middle">{row.date.slice(8)}/{row.date.slice(5, 7)}</text>
            ))}
            {segments.map((segment, index) => (
              <polyline key={index} fill="none" stroke="var(--color-brand-primary)" strokeWidth="3"
                points={segment.map((point) => `${x(point.index)},${y(point.value)}`).join(' ')} />
            ))}
            {rows.map((row, index) => row.value !== null && (
              <g className="point" key={row.date} tabIndex={0} role="button"
                aria-label={`${formatReportDate(row.date)} : ${row.value} pour cent`}
                onClick={() => setActivePoint(index)} onFocus={() => setActivePoint(index)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActivePoint(index);
                  }
                }}>
                <circle className="hit-area" cx={x(index)} cy={y(row.value)} r="14" />
                <circle className="point-dot" cx={x(index)} cy={y(row.value)} r="5" />
              </g>
            ))}
          </svg>
          <div className="legend"><span><i className="legend-line" />Valeurs renseignées</span><span><i className="legend-gap" />Interruption = non renseigné</span></div>
          <p className="chart-detail" role="status">{selected
            ? `${formatReportDate(selected.date)} : ${selected.value} % · ${stage}`
            : 'Touchez un point pour lire sa date et sa valeur.'}</p>
          <details>
            <summary>Voir les valeurs du graphique</summary>
            <table><caption>{title}{illustrative ? ' · Données fictives' : ''}</caption>
              <thead><tr><th scope="col">Date</th><th scope="col">Avancement</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.date}><td>{formatReportDate(row.date)}</td><td>{row.value === null ? 'Non renseigné' : `${row.value} %`}</td></tr>)}</tbody>
            </table>
          </details>
        </section>}
      </div>
    </section>
  );
}
