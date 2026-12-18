import Button from '../components/Button.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ProfilePage({ user = null, onLogout, support = null, onEndSupport, canExport = false }) {
  const action = useServerAction();
  return <>
    <section className="card"><h2>Mon profil</h2>
      {user ? <dl className="account-summary">
        <dt>Nom</dt><dd>{user.name || 'Non fourni'}</dd>
        <dt>Identifiant</dt><dd>{user.identifier || 'Non fourni'}</dd>
        <dt>Rôle</dt><dd>{user.role || 'Non fourni'}</dd>
        <dt>Projet</dt><dd>{user.projectLabel || 'Non fourni'}</dd>
      </dl> : <><p>Aucun compte connecté.</p><a className="btn primary" href="#login">Ouvrir la connexion</a></>}
      {support && <aside className="notice"><p>Session de support active · Acteur : {support.actorName || 'Non fourni'}.</p>
        <Button disabled={!onEndSupport || action.busy} onClick={() => action.run(onEndSupport, undefined, 'Fin de support confirmée par le serveur.')}>Revenir au compte initial</Button></aside>}
      {user && <Button disabled={!onLogout || action.busy} onClick={() => action.run(onLogout, undefined, 'Déconnexion confirmée par le serveur.')}>Se déconnecter</Button>}
      <p role="status" className="form-feedback">{action.message}</p>
    </section>
    <section className="card"><h2>Accès rapide</h2><div className="page-actions">
      <a className="btn outline" href="#validation">Validation des rapports</a>
      <a className="btn outline" href="#expenses">Dépenses</a>
      {canExport && <a className="btn outline" href="#exports">PDF et Excel</a>}
      <a className="btn outline" href="#accounts">Comptes</a>
      <a className="btn outline" href="#administration">Administration</a>
    </div></section>
    <p className="notice">Les informations de compte et les capacités sont fournies par le serveur. Aucun changement local de rôle n’est proposé.</p>
  </>;
}
