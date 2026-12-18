import MissingDataNotice from '../components/MissingDataNotice.jsx';
import SessionReport from '../components/SessionReport.jsx';
import { staffingTotal } from '../features/reports/staffing.js';

export default function ServerPreviewPage({ report, units, stages, canExport = false }) {
  const staff = report?.staff || [];
  const total = staffingTotal(staff);
  return <>
    <h2>Aperçu du rapport</h2>
    <div className="page-actions"><a className="btn outline" href="#report">Retour au rapport</a>{canExport && <a className="btn primary" href="#exports">PDF et Excel</a>}</div>
    <MissingDataNotice>Cet aperçu affiche uniquement les valeurs de la révision fournie par le serveur.
      Le PDF privé de référence n’est pas publié dans l’application. Les champs manquants restent non renseignés.</MissingDataNotice>
    {report?.date ? <SessionReport local={false} report={{
      date: report.date, statusLabel: report.statusLabel || 'Non fourni',
      staff, totalStaff: Number.isSafeInteger(total) ? total : null,
      groups: { grues: report.equipmentGroups?.grues || [], engins: report.equipmentGroups?.engins || [] },
      concrete: report.concrete, photos: report.photos || [],
      progress: report.progress || [], units, stages,
    }} /> : <section className="card empty"><h3>Aucun rapport à prévisualiser</h3><p>Le rapport et sa date ne sont pas encore disponibles.</p></section>}
  </>;
}
