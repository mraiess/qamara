import { useRef, useState } from 'react';
import EquipmentCard from '../components/EquipmentCard.jsx';
import Button from '../components/Button.jsx';
import StaffingEditor from '../components/StaffingEditor.jsx';
import StaffingReport from '../components/StaffingReport.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import { createStaffDraft, validateStaffDraft } from '../features/reports/staffing.js';
import { reportSections } from '../features/reports/report-summary.js';
import { useServerAction } from '../features/shared/useServerAction.js';
import { createEquipmentItem } from '../features/equipment/equipment.js';

export default function ServerReportPage({ report, section = 'effectifs', canEdit = false, onSave, equipmentStatuses = [], initialDraft, onDraftChange }) {
  const [staff, setStaff] = useState(() => initialDraft?.staff || createStaffDraft(report?.staff || []));
  const [items, setItems] = useState(() => initialDraft?.items || structuredClone(report?.equipmentGroups?.[section] || []));
  const initialCount = useRef(items.length);
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const action = useServerAction();
  const heading = reportSections.find(({ id }) => id === section)?.label;
  const staffing = section === 'effectifs';
  const available = staffing ? staff.length : items.length;
  const writable = ['effectifs', 'grues', 'engins'].includes(section) && canEdit && report?.locked === false && report?.version != null;
  const disabled = !writable || action.busy || ['report_locked', 'forbidden', 'expired'].includes(action.code);
  function updateStaff(next) {
    if (disabled) return;
    setStaff(next);
    setErrors({});
    onDraftChange?.({ staff: next, items, dirty: true });
  }
  function updateItems(next) {
    if (disabled) return;
    setItems(next);
    onDraftChange?.({ staff, items: next, dirty: true });
  }
  return <>
    <SectionNavigation activeSection={section} />
    <h2>{heading || 'Section introuvable'}</h2>
    {report && <div className="row report-meta"><span>{report.date || 'Date non fournie'}</span><StatusBadge>{report.statusLabel || 'Statut non fourni'}</StatusBadge></div>}
    <MissingDataNotice>{staffing ? 'Les équipes et catégories sont en saisie libre. Les totaux sont calculés à partir des nombres saisis.' : 'Le matériel, ses photos, les champs définitifs et les états autorisés doivent être fournis.'}
      {' '}Les champs actuels reprennent le preview ; aucun chiffre, état ou date du jour n’est inséré automatiquement.</MissingDataNotice>
    {!report || (!available && !writable) ? <section className="card empty"><h3>{staffing ? 'Aucun effectif fourni' : 'Aucun matériel fourni'}</h3><p>Cette section affichera les données du rapport autorisé dès leur réception.</p></section>
      : !writable ? <section className="card">
        <p className="notice">{report.locked ? 'Rapport verrouillé · Lecture seule.' : 'Lecture seule · Autorisation, état de verrouillage ou version non fourni.'}</p>
        {staffing ? <StaffingReport staff={report.staff || []} /> : <div className="report-table-scroll" tabIndex={0} role="region" aria-label={heading}><table className="data-table">
          <caption>{heading} · Données du rapport</caption>
          <thead><tr>{['Désignation', 'Date d’entrée', 'Opérateur', 'État'].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
           <tbody>{(report.equipmentGroups?.[section] || []).map((item) => <tr key={item.id}>{['designation', 'entryDate', 'operator', 'status'].map((key) => <td key={key}>{item[key] || 'Non renseigné'}</td>)}</tr>)}</tbody>
        </table></div>}
      </section>
        : <form ref={form} noValidate onSubmit={async (event) => {
          event.preventDefault();
          if (disabled) return;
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
            {staffing ? <StaffingEditor draft={staff} errors={errors} disabled={disabled} onChange={updateStaff} />
              : <div className="two equipment-grid">{items.map((item, index) => <EquipmentCard key={item.id} label={item.designation || `Matériel ${index + 1}`} status={item.status} initialOpen={index === 0 || index >= initialCount.current}>
              {item.photo?.url && <img className="equipment-server-photo" src={item.photo.url} alt={`Photo : ${item.designation || 'matériel'}`} />}
              {['designation', 'entryDate', 'operator'].map((key, fieldIndex) => <label className="field" key={key}><span>{['Désignation', 'Date d’entrée', 'Opérateur'][fieldIndex]}</span>
                <input type={key === 'entryDate' ? 'date' : 'text'} value={item[key] || ''} onChange={(event) => updateItems(items.map((row) => row.id === item.id ? { ...row, [key]: event.target.value } : row))} />
              </label>)}
              <label className="field"><span>État de marche</span><select disabled={!equipmentStatuses.length} value={item.status || ''} onChange={(event) => updateItems(items.map((row) => row.id === item.id ? { ...row, status: event.target.value } : row))}>
                <option value="">Non renseigné</option>{item.status && !equipmentStatuses.includes(item.status) && <option value={item.status}>{item.status}</option>}
                {equipmentStatuses.map((value) => <option value={value} key={value}>{value}</option>)}
              </select></label>
            </EquipmentCard>)}</div>}
            {!staffing && <Button disabled={disabled} onClick={() => updateItems([...items, createEquipmentItem()])}>{section === 'grues' ? 'Ajouter une grue' : 'Ajouter un engin'}</Button>}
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
