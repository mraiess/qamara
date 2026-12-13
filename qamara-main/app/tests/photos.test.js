import assert from 'node:assert/strict';
import test from 'node:test';

test('les fichiers non image ou SVG ne sont pas acceptés dans la galerie locale', async () => {
  const { photoFileError } = await import('../src/features/photos/photos.js');
  for (const type of ['', 'application/pdf', 'text/html', 'image/svg+xml']) {
    assert.ok(photoFileError({ type }));
  }
  for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/gif']) {
    assert.equal(photoFileError({ type }), null);
  }
});

test('le déplacement respecte les limites et ne modifie pas la collection initiale', async () => {
  const { movePhoto } = await import('../src/features/photos/photos.js');
  const photos = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(movePhoto(photos, 'b', -1).map(({ id }) => id), ['b', 'a', 'c']);
  assert.deepEqual(movePhoto(photos, 'b', 1).map(({ id }) => id), ['a', 'c', 'b']);
  assert.deepEqual(movePhoto(photos, 'a', -1), photos);
  assert.deepEqual(movePhoto(photos, 'c', 1), photos);
  assert.deepEqual(movePhoto(photos, 'inconnu', 1), photos);
  assert.deepEqual(photos.map(({ id }) => id), ['a', 'b', 'c']);
});
