import Button from '../components/Button.jsx';
import { demoAccounts } from '../features/demo-access/demo-access.js';

export default function DemoAccountsPage({ capabilities, onStartSupport }) {
  if (!capabilities.canActAs) {
    return <section className="card">
      <h2>Parcours de démonstration indisponible</h2>
      <p>La simulation « Agir en tant que » est réservée au parcours SuperAdmin, hors simulation déjà active. Aucun appel serveur n’est effectué.</p>
      <a className="btn outline" href="#plus">Retour à Mon espace</a>
    </section>;
  }
  return (
    <>
      <h2>Comptes fictifs</h2>
      <p className="notice">Simulation locale uniquement : aucun compte réel, aucun mot de passe et aucune session d’authentification.
        Les actions suivent le parcours choisi : Admin modifiable, Responsable en lecture seule.</p>
      <div className="two">
        {demoAccounts.map((account) => <section className="card" key={account.id}>
          <h3>{account.name}</h3>
          <p className="small">{account.role === 'Responsable' ? 'Consulter un exemple validé indépendant.' : 'Retrouver les saisies locales de démonstration.'}</p>
          <Button variant="primary" data-demo-target={account.id} onClick={() => onStartSupport(account.id)}>Agir en tant que {account.role} · simulation</Button>
        </section>)}
      </div>
      <p className="notice">Le bandeau de simulation reste visible sur chaque écran. Pas de simulation imbriquée.
        Les contrôles serveur, l’expiration et l’audit réel ne sont pas implémentés ici.</p>
    </>
  );
}
