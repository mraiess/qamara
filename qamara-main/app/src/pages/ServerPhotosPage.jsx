import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import { photoFileError } from '../features/photos/photos.js';
import { useServerAction } from '../features/shared/useServerAction.js';
import { isPhoneBrowser } from '../features/photos/camera.js';

export default function ServerPhotosPage({ photos = [], canEdit = false, onUpload, onRemove, onUpdate }) {
  const [selected, setSelected] = useState(null);
  const [captions, setCaptions] = useState({});
  const [error, setError] = useState('');
  const viewer = useRef(null);
  const action = useServerAction();
  const phoneCamera = isPhoneBrowser();
  async function upload(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    if (!files.length || !canEdit || !onUpload || action.busy) return;
    const errors = files.map(photoFileError).filter(Boolean);
    if (errors.length) { setError(errors[0]); return; }
    setError('');
    if (await action.run(onUpload, files, 'Photos reçues par le serveur.')) input.value = '';
  }
  return <>
    <h2>Photos du chantier</h2>
    <p className="notice">Les médias autorisés, leurs légendes, leur ordre et leur état de traitement doivent être fournis par Laravel.
      La sélection d’un fichier ne signifie pas que son envoi est terminé.</p>
    {canEdit && <section className="card"><div className="photo-import-actions">
      <label className="field"><span>Importer des photos</span><input className="photo-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={!onUpload || action.busy} onChange={upload} /></label>
      {phoneCamera && <label className="field"><span>Prendre une photo</span><input className="photo-file-input" id="server-photo-camera" type="file" accept="image/*" capture="environment" disabled={!onUpload || action.busy} onChange={upload} /></label>}
    </div></section>}
    {!photos.length ? <section className="card empty"><h3>Aucune photo disponible</h3><p>Aucun média autorisé n’a été fourni pour ce rapport.</p></section>
      : <div className="gallery">{photos.map((photo, index) => <section className="card photo" key={photo.id}>
        <button className="photo-open" onClick={() => { setSelected(photo); viewer.current.showModal(); }} aria-label={`Agrandir la photo ${index + 1}`}><img src={photo.url} alt={photo.caption || `Photo du chantier ${index + 1}`} /></button>
        {canEdit ? <><label className="field"><span>Légende de la photo {index + 1}</span><input value={captions[photo.id] ?? photo.caption ?? ''} onChange={(event) => setCaptions({ ...captions, [photo.id]: event.target.value })} disabled={action.busy} /></label>
          <div className="page-actions">
            <Button disabled={!onUpdate || action.busy} onClick={() => action.run(onUpdate, { id: photo.id, caption: captions[photo.id] ?? photo.caption ?? '' }, 'Légende confirmée par le serveur.')}>Enregistrer la légende</Button>
            <Button aria-label={`Déplacer la photo ${index + 1} avant`} disabled={!onUpdate || action.busy || index === 0} onClick={() => action.run(onUpdate, { id: photo.id, beforeId: photos[index - 1].id }, 'Ordre confirmé par le serveur.')}>Avant</Button>
            <Button aria-label={`Déplacer la photo ${index + 1} après`} disabled={!onUpdate || action.busy || index === photos.length - 1} onClick={() => action.run(onUpdate, { id: photo.id, afterId: photos[index + 1].id }, 'Ordre confirmé par le serveur.')}>Après</Button>
            <Button disabled={!onRemove || action.busy} onClick={() => {
              if (window.confirm('Supprimer cette photo du rapport ?')) action.run(onRemove, { id: photo.id }, 'Suppression confirmée par le serveur.');
            }}>Supprimer</Button>
          </div></> : <p>{photo.caption || 'Sans légende'}</p>}
      </section>)}</div>}
    {error && <p role="alert">{error}</p>}
    <p role="status" className="form-feedback">{action.message}</p>
    <dialog ref={viewer} className="photo-viewer" aria-label="Photo agrandie"><Button onClick={() => viewer.current.close()}>Fermer</Button>
      {selected && <><img src={selected.url} alt={selected.caption || 'Photo du chantier'} /><p>{selected.caption}</p></>}</dialog>
  </>;
}
