/** Indication d'interface, jamais une permission : un petit écran seul ne prouve
 * pas qu'il s'agit d'un téléphone. Le navigateur garde le choix du sélecteur natif.
 */
export function isPhoneBrowser(browser = globalThis.navigator) {
  return browser?.userAgentData?.mobile === true
    || /iPhone|iPod|Android.*Mobile/i.test(browser?.userAgent || '');
}
