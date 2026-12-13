import { formatReportDate } from '../features/reports/report-summary.js';
import StatusBadge from './StatusBadge.jsx';

function EquipmentTable({ group, items, local }) {
  const cranes = group === 'grues';
  const title = cranes ? 'État des grues' : 'État des engins et du matériel roulant';
  return (
    <section data-session-section={group}>
      <h3>{title}</h3>
      {items.length ? <div className="report-table-scroll" tabIndex={0} role="region" aria-label={`Tableau : ${title}`}>
        <table className="session-equipment-table">
          <caption>{title} · {local ? 'Données conservées dans cette session' : 'Données du rapport'}</caption>
          <thead><tr><th scope="col">N°</th><th scope="col">Photo</th><th scope="col">Désignation</th>
            <th scope="col">Date d’entrée</th><th scope="col">{cranes ? 'Grutier' : 'Chauffeur / opérateur'}</th><th scope="col">État de marche</th></tr></thead>
          <tbody>{items.map((item, index) => <tr key={item.id}>
            <td>{index + 1}</td>
            <td>{item.photo ? <img src={item.photo.url} alt={`Photo : ${item.designation || `matériel ${index + 1}`}`} /> : 'Photo non fournie'}</td>
            <td>{item.designation || 'Non renseigné'}</td>
            <td>{item.entryDate ? formatReportDate(item.entryDate) : 'Non renseignée'}</td>
            <td>{item.operator || 'Non renseigné'}</td><td>{item.status || 'Non renseigné'}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p>Aucun matériel renseigné pour ce groupe.</p>}
    </section>
  );
}

export default function SessionReport({ report, section = null, local = true }) {
  const shows = (name) => section === null || section === name;
  return (
    <article className="session-report" aria-label={local ? 'Rapport de la session locale' : 'Rapport du chantier'}>
      <header className="session-report-heading">
        <strong className="mark">SBTH</strong>
        <h2>QAMARA BEACHE · Rapport journalier de chantier</h2>
        <p>{formatReportDate(report.date)}{local ? ' · Démonstration locale' : ''}</p>
        <StatusBadge>{report.statusLabel}</StatusBadge>
      </header>
      <p className="notice">Aperçu des valeurs uniquement. La mise en page d’impression définitive et les exports de ces données seront réalisés côté Laravel.
        Les champs métier ouverts restent non renseignés.</p>
      {shows('effectifs') && <section data-session-section="effectifs">
        <h3>Effectifs du chantier</h3>
        <table className="session-staff-table"><caption>{local ? 'Effectifs conservés dans la session' : 'Effectifs du rapport'}</caption>
          <thead><tr><th scope="col">Équipe</th><th scope="col">Effectif</th></tr></thead>
          <tbody>{report.staff.map((team) => <tr key={team.id}><th scope="row">{team.label}</th><td>{team.count ?? 'Non renseigné'}</td></tr>)}</tbody>
          <tfoot><tr><th scope="row">Total du chantier</th><td data-session-staff-total>{report.totalStaff ?? 'Non renseigné'}</td></tr></tfoot>
        </table>
        <p className="small">Le détail par métier n’est pas déduit des anciens totaux.</p>
      </section>}
      {shows('grues') && <EquipmentTable group="grues" items={report.groups.grues} local={local} />}
      {shows('engins') && <EquipmentTable group="engins" items={report.groups.engins} local={local} />}
      {shows('beton') && <section data-session-section="beton"><h3>Béton et armature</h3><p>{report.concrete?.situation === 'none' ? 'Aucune opération déclarée pour cette journée.' : 'Section non renseignée. Champs et unités à confirmer.'}</p></section>}
      {shows('avancement') && <section data-session-section="avancement"><h3>Avancement des structures</h3>
        <p>{local ? 'Présentation de saisie à choisir (A, B, C ou combinaison). Les courbes fictives du tableau de bord ne constituent pas des relevés de ce rapport.' : 'Relevés détaillés à fournir pour cette révision. Aucun avancement n’est déduit des autres rapports.'}</p>
      </section>}
      {shows('photos') && <section data-session-section="photos">
        <h3>Photos prises du chantier</h3>
        {report.photos.length ? <div className="session-report-photos">{report.photos.map((photo, index) => (
          <figure key={photo.id}><img src={photo.url} alt={photo.caption || `Photo du chantier ${index + 1}`} />
            {photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>
        ))}</div> : <p>{local ? 'Aucune photo ajoutée dans cette session.' : 'Aucune photo fournie pour ce rapport.'}</p>}
      </section>}
    </article>
  );
}
