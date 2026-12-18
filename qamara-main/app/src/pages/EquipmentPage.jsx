import { useRef, useState } from 'react';
import EquipmentCard from '../components/EquipmentCard.jsx';
import Button from '../components/Button.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatReportDate } from '../features/reports/report-summary.js';
import { demoEquipmentStatuses, equipmentGroupLabels, isEquipmentDirty, validateEquipment } from '../features/equipment/equipment.js';

export default function EquipmentPage({ report, group, editor }) {
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [photoError, setPhotoError] = useState('');
  const form = useRef(null);
  const { draft } = editor.groups[group];
  const initialCount = useRef(draft.length);
  const dirty = isEquipmentDirty(editor.groups[group]);
  const busy = Boolean(editor.pending[group]);
  const singular = group === 'grues' ? 'Grue' : 'Équipement';

  function change(id, field, value) {
    editor.change(group, id, field, value);
    setErrors((previous) => ({ ...previous, [id]: undefined }));
    setMessage('');
  }

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validateEquipment(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setMessage('Corrigez les champs indiqués. Votre saisie est conservée.');
      requestAnimationFrame(() => {
        const field = form.current?.querySelector('[aria-invalid="true"]');
        const card = field?.closest('details');
        if (card) card.open = true;
        field?.focus();
      });
      return;
    }
    editor.save(group);
    setMessage(`${equipmentGroupLabels[group]} : données conservées dans cette session uniquement. Aucun envoi au serveur.`);
  }

  return (
    <>
      <div className="row report-meta"><span className="small">{formatReportDate(report.date)}</span><StatusBadge>{report.statusLabel}</StatusBadge></div>
      <SectionNavigation activeSection={group} />
      <h2>{equipmentGroupLabels[group]}</h2>
      <p className="notice">Données fictives · {draft.length} {group === 'grues' ? 'grues' : 'équipements'} dans ce groupe.
        Les champs et les états restent à confirmer (O08). « Non renseigné » ne signifie pas « En marche ».</p>
      <form className="equipment-form" ref={form} noValidate onSubmit={submit}>
        {draft.length ? <div className="equipment-grid" aria-label={equipmentGroupLabels[group]}>
          {draft.map((item, index) => {
            const label = `${singular} ${String(index + 1).padStart(2, '0')}`;
            return (
              <EquipmentCard key={item.id} data-equipment-id={item.id} label={label} designation={item.designation} status={item.status}
                initialOpen={index === 0 || index >= initialCount.current} invalid={Boolean(errors[item.id])}>
                {item.photo
                  ? <img className="crane-photo" src={item.photo.url} alt={`Photo locale · ${item.designation || label}`} />
                  : <div className="crane-photo crane-photo-empty equipment-placeholder" role="img" aria-label={`Photo non fournie pour ${label}`}>Photo non fournie</div>}
                {[
                  ['designation', 'Désignation', 'text'],
                  ['operator', group === 'grues' ? 'Grutier' : 'Chauffeur / opérateur', 'text'],
                  ['entryDate', 'Date d’entrée', 'date'],
                ].map(([field, name, type]) => {
                  const inputId = `${item.id}-${field}`;
                  const error = errors[item.id]?.[field];
                  return <label className="field" key={field} htmlFor={inputId}><span>{name}</span>
                    <input id={inputId} type={type} value={item[field]} disabled={busy}
                      aria-label={`${name} · ${label}`} aria-invalid={error ? 'true' : undefined}
                      aria-describedby={error ? `${inputId}-error` : undefined}
                      onChange={(event) => change(item.id, field, event.target.value)} />
                    {error && <span className="field-error" id={`${inputId}-error`}>{error}</span>}
                  </label>;
                })}
                <label className="field" htmlFor={`${item.id}-status`}><span>État de marche · options de démonstration</span>
                  <select id={`${item.id}-status`} value={item.status} disabled={busy}
                    aria-label={`État de marche · ${label}`} aria-invalid={errors[item.id]?.status ? 'true' : undefined}
                    aria-describedby={errors[item.id]?.status ? `${item.id}-status-error` : undefined}
                    onChange={(event) => change(item.id, 'status', event.target.value)}>
                    <option value="">Non renseigné</option>
                    {demoEquipmentStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                  {errors[item.id]?.status && <span className="field-error" id={`${item.id}-status-error`}>{errors[item.id].status}</span>}
                </label>
                <label className="field" htmlFor={`${item.id}-photo`}><span>{item.photo ? 'Remplacer la photo locale' : 'Ajouter une photo locale'}</span>
                  <input id={`${item.id}-photo`} type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy}
                    aria-label={`Photo locale · ${label}`} onChange={async (event) => {
                      const input = event.currentTarget;
                      const file = input.files[0];
                      if (!file) return;
                      setPhotoError('');
                      setMessage('');
                      try {
                        if (await editor.replacePhoto(group, item.id, file)) setMessage('Photo ajoutée au brouillon local, sans envoi au serveur.');
                      } catch (error) {
                        setPhotoError(`${label} : ${error.message} La photo précédente est conservée.`);
                      } finally {
                        input.value = '';
                      }
                    }} />
                </label>
                {item.photo && <Button disabled={busy} onClick={() => change(item.id, 'photo', null)}>Retirer la photo de {label}</Button>}
              </EquipmentCard>
            );
          })}
        </div> : <p className="card empty">Aucun matériel dans ce groupe de démonstration.</p>}
        <Button disabled={busy} onClick={() => { editor.add(group); setMessage(''); }}>{group === 'grues' ? 'Ajouter une grue' : 'Ajouter un engin'}</Button>
        <div className="stack report-actions">
          <Button type="submit" variant="primary" disabled={busy || !draft.length}>Conserver ce groupe dans cette session</Button>
          <Button disabled={busy || !dirty} onClick={() => {
            if (window.confirm(`Annuler les modifications non conservées : ${equipmentGroupLabels[group]} ?`)) {
              editor.reset(group);
              setErrors({});
              setPhotoError('');
              setMessage('Les dernières valeurs conservées dans cette session sont restaurées.');
            }
          }}>Annuler les modifications du groupe</Button>
          <a className="btn outline" href="#home">Retour à l’accueil</a>
          <a className="btn outline" href="#preview/session">Prévisualiser les valeurs conservées</a>
        </div>
        {photoError && <p className="field-error" role="alert">{photoError}</p>}
        <p className="form-feedback" role="status">{busy ? 'Lecture de la photo sur cet appareil…' : message}</p>
        <p className="saving">{dirty ? 'Modifications locales non conservées' : 'Valeurs de démonstration en mémoire · aucune sauvegarde serveur'}</p>
        <p className="notice">Les photos de matériel sont distinctes des photos quotidiennes du chantier. La navigation conserve la saisie ; recharger réinitialise la démo.</p>
      </form>
    </>
  );
}
