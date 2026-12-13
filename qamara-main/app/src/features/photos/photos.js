// Filtrage de confort pour la démo. Ce n'est pas une validation de sécurité :
// Dev B devra vérifier contenu/MIME, dimensions, droits et verrouillage côté Laravel.
export function photoFileError(file) {
  return ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)
    ? null : 'Utilisez une image JPEG, PNG, WebP ou GIF.';
}

export function movePhoto(photos, id, delta) {
  const from = photos.findIndex((photo) => photo.id === id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= photos.length) return photos;
  const next = [...photos];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
