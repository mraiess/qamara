import { useState } from 'react';
import Button from '../components/Button.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ConcretePage({ value = 'unknown', canEdit = false, onSave }) {
  const [draft, setDraft] = useState(value);
  const action = useServerAction();
  const labels = { unknown: 'Non renseigné', none: 'Aucune opération aujourd’hui' };
  return <>
    <SectionNavigation activeSection="beton" />
    <h2>Béton et armature</h2>
    <MissingDataNotice>Les tableaux, champs, volumes, unités et justificatifs doivent être fournis par SBTH.
      La situation ci-dessous reprend le preview ; aucune quantité n’est déduite.</MissingDataNotice>
    <section className="card"><h3>Activité de la journée</h3>
      <p>Une situation non renseignée ne signifie pas qu’aucun travail n’a eu lieu.</p>
      {canEdit ? <label className="field"><span>Situation</span><select id="concrete-situation" value={draft} disabled={action.busy} onChange={(event) => setDraft(event.target.value)}>
        {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label> : <p><strong>Situation :</strong> {labels[value] || 'Non renseigné'}</p>}
      <div className="page-actions">{canEdit && <><Button variant="primary" disabled={!onSave || action.busy} onClick={() => action.run(onSave, { situation: draft }, 'Situation confirmée par le serveur.')}>Enregistrer la situation</Button>
        <Button disabled={draft === value || action.busy} onClick={() => setDraft(value)}>Annuler la modification</Button></>}
        <a className="btn outline" href="#preview/session">Aperçu du rapport</a></div>
      {!onSave && <p className="small">Serveur non raccordé : aucune situation enregistrée.</p>}
      <p role="status" className="form-feedback">{action.message}</p>
    </section>
  </>;
}
