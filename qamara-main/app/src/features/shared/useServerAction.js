import { useEffect, useRef, useState } from 'react';

const errors = {
  forbidden: 'Action non autorisée. Aucune modification confirmée.',
  expired: 'Session expirée. Reconnectez-vous ; votre saisie reste visible.',
  conflict: 'Le contenu a changé sur le serveur. Votre saisie est conservée ; rechargez les données avant de réessayer.',
  report_locked: 'Ce rapport est verrouillé. Aucune modification confirmée.',
  validation: 'Le serveur a refusé les valeurs. Vérifiez votre saisie.',
};

/** Dev B : un callback confirme explicitement { ok: true } après acquittement
 * serveur ; une Promise résolue sans résultat n'est pas une sauvegarde.
 */
export function useServerAction() {
  const [state, setState] = useState({ busy: false, message: '', success: false });
  const pending = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  async function run(action, payload, successMessage) {
    if (pending.current) return false;
    if (!action) {
      setState({ busy: false, success: false, message: 'Serveur non raccordé. Aucune modification envoyée.' });
      return false;
    }
    pending.current = true;
    setState({ busy: true, success: false, message: 'Traitement en cours…' });
    try {
      const result = await action(payload);
      if (result?.ok !== true) throw new Error('unacknowledged');
      if (!mounted.current) return false;
      setState({ busy: false, success: true, message: successMessage, code: null });
      return true;
    } catch (error) {
      if (mounted.current) setState({
        busy: false, success: false,
        code: error?.code,
        message: errors[error?.code] || 'Aucune confirmation du serveur. Votre saisie est conservée ; vérifiez la situation avant de réessayer.',
      });
      return false;
    } finally {
      pending.current = false;
    }
  }
  return { ...state, run };
}
