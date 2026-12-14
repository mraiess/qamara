import { staffingTotal } from '../features/reports/staffing.js';

export default function StaffingReport({ staff, caption = 'Effectifs du rapport' }) {
  return <div className="report-table-scroll" tabIndex={0} role="region" aria-label={caption}>
    <table className="session-staff-table"><caption>{caption}</caption>
      <thead><tr><th scope="col">Équipe / catégorie</th><th scope="col">Effectif</th></tr></thead>
      {staff.map((team) => <tbody key={team.id}>
        <tr><th scope="row">{team.label}</th><td>{!Array.isArray(team.categories) ? staffingTotal([team]) ?? 'Non renseigné' : ''}</td></tr>
        {team.categories?.map((category) => <tr key={category.id}><th scope="row">{category.label}</th><td>{staffingTotal([category]) ?? 'Non renseigné'}</td></tr>)}
        {Array.isArray(team.categories) && <tr><th scope="row">Total équipe · {team.label}</th><td>{staffingTotal([team]) ?? 'Non renseigné'}</td></tr>}
      </tbody>)}
      <tfoot><tr><th scope="row">Total du chantier</th><td data-session-staff-total>{staffingTotal(staff) ?? 'Non renseigné'}</td></tr></tfoot>
    </table>
  </div>;
}
