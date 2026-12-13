import Button from './Button.jsx';

/** États de lecture partagés ; aucune erreur ne déclenche un repli vers des mocks. */
export default function DataState({ status = 'ready', onRetry, children }) {
  if (status === 'ready') return children;
  const messages = {
    loading: ['Chargement…', 'Les données sont en cours de lecture.'],
    error: ['Impossible de charger les données', 'Votre saisie n’a pas été remplacée. Réessayez lorsque le service est disponible.'],
    forbidden: ['Accès non autorisé', 'Ce compte ne dispose pas de l’accès nécessaire.'],
    expired: ['Session expirée', 'Reconnectez-vous avant de poursuivre. Aucune sauvegarde n’est confirmée.'],
  };
  const [title, text] = messages[status] || messages.error;
  return <section className="card" role={status === 'loading' ? 'status' : 'alert'}>
    <h2>{title}</h2><p>{text}</p>
    {status === 'error' && onRetry && <Button onClick={onRetry}>Réessayer</Button>}
    {status === 'expired' && <a className="btn outline" href="#login">Se reconnecter</a>}
  </section>;
}
