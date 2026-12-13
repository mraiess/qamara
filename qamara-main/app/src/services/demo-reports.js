import { homeData } from '../mocks/home-data.js';

/** Frontière de lecture pour Dev B.
 * Remplacer ce service lorsque le transport Laravel (Inertia ou API) sera confirmé.
 * Ce format est local et provisoire, pas un contrat serveur déjà adopté.
 * Pas de sauvegarde, pas de localStorage, pas d'appel réseau ni de compte connecté.
 */
export async function loadHomeData() {
  return structuredClone(homeData);
}
