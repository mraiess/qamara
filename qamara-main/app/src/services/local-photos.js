import { photoFileError } from '../features/photos/photos.js';

/** Aperçu local uniquement : rien n'est téléversé ni conservé sur disque.
 * Chaque URL créée doit être libérée lors de la suppression/fermeture de l'app.
 */
export async function prepareLocalPhoto(file) {
  const error = photoFileError(file);
  if (error) throw new Error(error);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { id: crypto.randomUUID(), url, caption: file.name };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('Cette image ne peut pas être lue.');
  }
}
