import SectionNavigation from '../components/SectionNavigation.jsx';
import SessionReport from '../components/SessionReport.jsx';

export default function ReadOnlyReportPage({ report, section = 'effectifs' }) {
  return (
    <>
      <SectionNavigation activeSection={section} />
      <p className="notice">Lecture seule · Exemple fictif validé distinct du brouillon Admin.
        La visibilité réelle des brouillons reste à confirmer ; aucune donnée n’est validée en changeant de rôle.</p>
      <SessionReport report={report} section={section} />
      <a className="btn outline report-actions" href="#preview/session">Consulter le rapport d’exemple complet</a>
    </>
  );
}
