import { useState } from 'react';
import Button from '../components/Button.jsx';
import DataState from '../components/DataState.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function AccountsPage({ accounts = [], status = 'ready', allowedRoles = [], canManage = false, onSave, onStartSupport, onRetry }) {
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState(null);
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState('');
  const action = useServerAction();
  const rows = accounts.filter((account) => `${account.name} ${account.identifier || ''}`.toLocaleLowerCase('fr').includes(search.trim().toLocaleLowerCase('fr')));
  return <DataState status={status} onRetry={onRetry}>
    <h2>Gestion des comptes</h2>
    <MissingDataNotice>La liste autorisée, les rôles attribuables et les actions permises doivent venir du serveur.
      La création, les comptes protégés et les règles de support restent à raccorder. Aucun mot de passe existant n’est affiché.</MissingDataNotice>
    <label className="field"><span>Rechercher un compte</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    <div className="page-actions"><Button disabled={!canManage || !allowedRoles.length || action.busy} onClick={() => setDraft({ name: '', identifier: '', role: '' })}>Nouveau compte</Button></div>
    <section className="card list-card" aria-label="Comptes disponibles">
      {rows.length ? rows.map((account) => <div className="item account-item" key={account.id}>
        <span className="label"><strong>{account.name}</strong><span>{account.identifier || 'Identifiant non fourni'} · {account.role || 'Rôle non fourni'}</span></span>
        <div className="page-actions">
          <Button disabled={!canManage || !account.canEdit || action.busy} onClick={() => setDraft({ ...account })}>Modifier</Button>
          {onStartSupport && account.canImpersonate && <Button disabled={action.busy} onClick={() => { setTarget(account); setReason(''); }}>Agir en tant que</Button>}
        </div>
      </div>) : <div className="empty"><h3>Aucun compte disponible</h3><p>{accounts.length ? 'Aucun résultat pour cette recherche.' : 'Les comptes autorisés ne sont pas encore fournis.'}</p></div>}
    </section>
    {draft && <form className="card" data-account-editor onSubmit={async (event) => {
      event.preventDefault();
      if (!canManage || !allowedRoles.includes(draft.role) || !onSave) return;
      await action.run(onSave, { id: draft.id, name: draft.name, identifier: draft.identifier, role: draft.role }, 'Compte confirmé par le serveur.');
    }}>
      <h3>{draft.id ? 'Modifier le compte' : 'Créer un compte'}</h3>
      <label className="field"><span>Nom</span><input required value={draft.name} disabled={action.busy} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <label className="field"><span>Identifiant</span><input required autoComplete="off" value={draft.identifier || ''} disabled={action.busy} onChange={(event) => setDraft({ ...draft, identifier: event.target.value })} /></label>
      <label className="field"><span>Rôle attribuable</span><select required value={draft.role} disabled={action.busy} onChange={(event) => setDraft({ ...draft, role: event.target.value })}>
        <option value="">Choisir un rôle autorisé</option>{allowedRoles.map((role) => <option value={role} key={role}>{role}</option>)}
      </select></label>
      <p className="small">Les rôles autorisés ne sont jamais déduits du rôle courant. La remise initiale des accès sera gérée par Laravel selon la politique retenue.</p>
      <div className="page-actions"><Button type="submit" variant="primary" disabled={!onSave || action.busy || !canManage}>Enregistrer le compte</Button>
        <Button disabled={action.busy} onClick={() => { if (window.confirm('Fermer le formulaire sans conserver la saisie ?')) setDraft(null); }}>Annuler</Button></div>
    </form>}
    {target && onStartSupport && <form className="card" onSubmit={async (event) => {
      event.preventDefault();
      if (!target.canImpersonate || !onStartSupport) return;
      await action.run(onStartSupport, { targetId: target.id, reason }, 'Session de support confirmée par le serveur.');
    }}>
      <h3>Agir en tant que {target.name}</h3>
      <p>Les actions suivront les droits du compte cible. Le serveur doit vérifier la réauthentification, la durée et les cibles protégées.</p>
      <label className="field"><span>Motif du support (politique à confirmer)</span><textarea value={reason} disabled={action.busy} onChange={(event) => setReason(event.target.value)} /></label>
      <div className="page-actions"><Button variant="primary" type="submit" disabled={!onStartSupport || action.busy}>Démarrer le support</Button>
        <Button disabled={action.busy} onClick={() => setTarget(null)}>Annuler</Button></div>
    </form>}
    <p role="status" className="form-feedback">{action.message}</p>
  </DataState>;
}
