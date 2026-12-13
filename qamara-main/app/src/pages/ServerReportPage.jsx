import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import CountField from '../components/CountField.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import { createStaffDraft, validateStaffDraft } from '../features/reports/staffing.js';
import { reportSections } from '../features/reports/report-summary.js';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ServerReportPage({ report, section = 'effectifs', canEdit = false, onSave, equipmentStatuses = [], initialDraft, onDraftChange }) {
  const [staff, setStaff] = useState(() => initialDraft?.staff || createStaffDraft(report?.staff || []));
  const [items, setItems] = useState(() => initialDraft?.items || structuredClone(report?.equipmentGroups?.[section] || []));
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const action = useServerAction();
  const heading = reportSections.find(({ id }) => id === section)?.label;
  const staffing = section === 'effectifs';
  const available = staffing ? staff.length : items.length;
  const writable = canEdit && report?.locked === false && report?.version != null;
  function updateStaff(next) {
    setStaff(next);
    onDraftChange?.({ staff: next, items, dirty: true });
  }
  function updateItems(next) {
    setItems(next);
    onDraftChange?.({ staff, items: next, dirty: true });
  }
  return <>
    <SectionNavigation activeSection={section} />
    <h2>{heading || 'Section introuvable'}</h2>
    {report && <div className="row report-meta"><span>{report.date || 'Date non fournie'}</span><StatusBadge>{report.statusLabel || 'Statut non fourni'}</StatusBadge></div>}
    <MissingDataNotice>{staffing ? 'Les équipes, le détail par métier et les effectifs doivent être fournis.' : 'Le matériel, ses photos, les champs définitifs et les états autorisés doivent être fournis.'}
      {' '}Les champs actuels reprennent le preview ; aucun chiffre, état ou date du jour n’est inséré automatiquement.</MissingDataNotice>
    {!report || !available ? <section className="card empty"><h3>{staffing ? 'Aucun effectif fourni' : 'Aucun matériel fourni'}</h3><p>Cette section affichera les données du rapport autorisé dès leur réception.</p></section>
      : !writable ? <section className="card">
        <p className="notice">{report.locked ? 'Rapport verrouillé · Lecture seule.' : 'Lecture seule · Autorisation, état de verrouillage ou version non fourni.'}</p>
        <div className="report-table-scroll" tabIndex={0} role="region" aria-label={heading}><table className="data-table">
          <caption>{heading} · Données du rapport</caption>
          <thead><tr>{(staffing ? ['Équipe', 'Effectif'] : ['Désignation', 'Date d’entrée', 'Opérateur', 'État']).map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{staffing ? staff.map((team) => <tr key={team.id}><th scope="row">{team.label}</th><td>{team.value === '' || team.value === 'null' ? 'Non renseigné' : team.value}</td></tr>)
            : items.map((item) => <tr key={item.id}>{['designation', 'entryDate', 'operator', 'status'].map((key) => <td key={key}>{item[key] || 'Non renseigné'}</td>)}</tr>)}</tbody>
        </table></div>
      </section>
        : <form ref={form} noValidate onSubmit={async (event) => {
          event.preventDefault();
          const checked = staffing ? validateStaffDraft(staff) : { errors: {}, staff: null };
          setErrors(checked.errors);
          if (Object.keys(checked.errors).length) {
            requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
            return;
          }
          if (await action.run(onSave, { reportId: report.id, expectedVersion: initialDraft?.version ?? report.version, section, values: staffing ? checked.staff : items }, 'Section confirmée par le serveur.')) {
            onDraftChange?.({ staff, items, dirty: false });
          }
        }}>
          <fieldset disabled={action.busy || ['report_locked', 'forbidden', 'expired'].includes(action.code)} className="plain-fieldset"><legend className="sr-only">{heading}</legend>
            {staffing ? <section className="card">{staff.map((team) => <CountField key={team.id} id={`server-staff-${team.id}`} label={team.label} value={team.value} error={errors[team.id]} onChange={(value) => updateStaff(staff.map((row) => row.id === team.id ? { ...row, value } : row))} />)}
              {errors.total && <p role="alert">{errors.total}</p>}
            </section> : <div className="two equipment-grid">{items.map((item, index) => <section className="card" key={item.id}><h3>{item.designation || `Matériel ${index + 1}`}</h3>
              {item.photo?.url && <img className="equipment-server-photo" src={item.photo.url} alt={`Photo : ${item.designation || 'matériel'}`} />}
              {['designation', 'entryDate', 'operator'].map((key, fieldIndex) => <label className="field" key={key}><span>{['Désignation', 'Date d’entrée', 'Opérateur'][fieldIndex]}</span>
                <input type={key === 'entryDate' ? 'date' : 'text'} value={item[key] || ''} onChange={(event) => updateItems(items.map((row) => row.id === item.id ? { ...row, [key]: event.target.value } : row))} />
              </label>)}
              <label className="field"><span>État de marche</span><select disabled={!equipmentStatuses.length} value={item.status || ''} onChange={(event) => updateItems(items.map((row) => row.id === item.id ? { ...row, status: event.target.value } : row))}>
                <option value="">Non renseigné</option>{item.status && !equipmentStatuses.includes(item.status) && <option value={item.status}>{item.status}</option>}
                {equipmentStatuses.map((value) => <option value={value} key={value}>{value}</option>)}
              </select></label>
            </section>)}</div>}
            <div className="page-actions"><Button variant="primary" type="submit" disabled={!onSave}>{action.busy ? 'Enregistrement…' : 'Enregistrer la section'}</Button>
              <Button onClick={() => {
                if (window.confirm('Annuler les modifications de cette section ?')) {
                  setStaff(createStaffDraft(report.staff || []));
                  setItems(structuredClone(report.equipmentGroups?.[section] || []));
                  onDraftChange?.({ staff: createStaffDraft(report.staff || []), items: structuredClone(report.equipmentGroups?.[section] || []), dirty: false, version: report.version });
                  setErrors({});
                }
              }}>Annuler les modifications</Button></div>
          </fieldset>
          {!onSave && <p className="notice">Service de sauvegarde non fourni. Aucun envoi effectué.</p>}
          {action.code === 'expired' && <a className="btn outline" href="#login">Se reconnecter</a>}
          <p role="status" className="form-feedback">{action.message}</p>
        </form>}
    <a className="btn outline report-actions" href="#preview">Aperçu du rapport</a>
  </>;
}
