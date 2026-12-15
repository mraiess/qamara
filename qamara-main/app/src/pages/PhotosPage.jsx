import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { isPhoneBrowser } from '../features/photos/camera.js';

export default function PhotosPage({ photos, onImport, onRemove, onMove, onCaption, readOnly = false }) {
  const filesInput = useRef(null);
  const cameraInput = useRef(null);
  const viewer = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errors, setErrors] = useState([]);
  const selectedPhoto = photos.find(({ id }) => id === selectedId);
  const phoneCamera = isPhoneBrowser();

  async function importFiles(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files);
    if (!files.length || readOnly || busy) return;
    setBusy(true);
    setErrors([]);
    setFeedback('Lecture des images sur cet appareil…');
    try {
      const result = await onImport(files);
      setErrors(result.errors);
      setFeedback(`${result.added} photo(s) ajoutée(s) à la session locale. Aucun envoi au serveur.`);
    } catch {
      setFeedback('');
      setErrors(['Impossible de préparer les photos. Réessayez avec un fichier à la fois.']);
    } finally {
      input.value = ''; // Permet de sélectionner à nouveau un même fichier après erreur.
      setBusy(false);
    }
  }

  return (
    <>
      <p className="notice">{readOnly
        ? 'Lecture seule · Photos de l’exemple fictif validé, sans accès à la galerie du brouillon Admin.'
        : 'Galerie locale de démonstration. Aucune photo n’est envoyée. Recharger ou fermer la page supprime les aperçus.'}</p>
      {!readOnly && <><div className="photo-import-actions">
        <Button variant="primary" disabled={busy} onClick={() => filesInput.current.click()}><Icon name="photos" />Importer des photos</Button>
        {phoneCamera && <Button disabled={busy} onClick={() => cameraInput.current.click()}>Prendre une photo</Button>}
      </div>
      <input ref={filesInput} id="photo-files" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={importFiles} />
      {phoneCamera && <input ref={cameraInput} id="photo-camera" type="file" accept="image/*" capture="environment" hidden onChange={importFiles} />}
      </>}
      <p role="status" className="form-feedback">{feedback || `${photos.length} photo(s) ${readOnly ? 'dans cet exemple validé' : 'dans cette session'}`}</p>
      {errors.length > 0 && <div role="alert" className="notice"><ul>{errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
      {photos.length ? (
        <div className="gallery" aria-label="Photos du chantier">
          {photos.map((photo, index) => (
            <figure className="photo" key={photo.id}>
              <button className="photo-open" aria-label={`Agrandir la photo ${index + 1}`} onClick={() => {
                setSelectedId(photo.id);
                viewer.current.showModal();
              }}><img src={photo.url} alt={photo.caption || `Photo du chantier ${index + 1}`} /></button>
              <figcaption>
                {readOnly ? <p>{photo.caption}</p> : <label className="field"><span>Légende de la photo {index + 1}</span>
                  <input type="text" value={photo.caption} onChange={(event) => onCaption(photo.id, event.target.value)} />
                </label>}
              </figcaption>
              {!readOnly && <div className="photo-actions">
                <button disabled={index === 0} aria-label={`Déplacer la photo ${index + 1} avant`} onClick={() => onMove(photo.id, -1)}>←</button>
                <button onClick={() => {
                  onRemove(photo.id);
                  setFeedback('Photo supprimée de la session locale.');
                }} aria-label={`Supprimer la photo ${index + 1}`}>Supprimer</button>
                <button disabled={index === photos.length - 1} aria-label={`Déplacer la photo ${index + 1} après`} onClick={() => onMove(photo.id, 1)}>→</button>
              </div>}
            </figure>
          ))}
        </div>
      ) : <section className="card empty"><Icon name="photos" /><h2>Aucune photo pour cette journée</h2><p>{readOnly ? 'Aucune photo disponible dans cet exemple validé.' : 'Importez des images pour tester la galerie et leur ordre.'}</p></section>}
      <dialog ref={viewer} className="photo-viewer" aria-labelledby="photo-viewer-title">
        <h2 id="photo-viewer-title">Photo du chantier</h2>
        {selectedPhoto && <><img src={selectedPhoto.url} alt={selectedPhoto.caption || 'Photo du chantier'} /><p>{selectedPhoto.caption}</p></>}
        <Button onClick={() => viewer.current.close()}>Fermer l’aperçu</Button>
      </dialog>
    </>
  );
}
