import assert from 'node:assert/strict';
import test from 'node:test';

test('la capture est proposée aux téléphones, pas aux navigateurs desktop ou tablettes', async () => {
  const { isPhoneBrowser } = await import('../src/features/photos/camera.js');
  for (const userAgent of [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36',
  ]) assert.equal(isPhoneBrowser({ userAgent }), true);
  assert.equal(isPhoneBrowser({ userAgentData: { mobile: true }, userAgent: '' }), true);
  for (const userAgent of [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Safari/605.1.15',
    'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
    'Mozilla/5.0 (Linux; Android 15; Tablet) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
    '',
  ]) assert.equal(isPhoneBrowser({ userAgent }), false);
  assert.equal(isPhoneBrowser(undefined), false);
});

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
