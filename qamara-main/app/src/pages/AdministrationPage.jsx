import MissingDataNotice from '../components/MissingDataNotice.jsx';
import DataState from '../components/DataState.jsx';

export default function AdministrationPage({ status = 'ready', project = null, audit = [], onRetry }) {
  return <DataState status={status} onRetry={onRetry}>
    <h2>Administration</h2>
    <MissingDataNotice>Le périmètre administratif, la configuration projet, les événements d’audit et les opérations de sauvegarde restent à fournir.
      Aucun outil destructif ni sauvegarde fictive n’est déclenché depuis cette page.</MissingDataNotice>
    <div className="two">
      <section className="card"><h3>Projet et configuration</h3>
        <dl className="account-summary"><dt>Projet</dt><dd>{project?.label || 'Non fourni'}</dd><dt>Fuseau horaire</dt><dd>{project?.timezone || 'À confirmer'}</dd></dl>
        <p className="small">Les paramètres métier ne sont pas déduits de l’heure de cet appareil.</p>
      </section>
      <section className="card"><h3>Comptes et support</h3><p>Consulter les comptes autorisés et les possibilités de support renvoyées par le serveur.</p><a className="btn outline" href="#accounts">Ouvrir les comptes</a></section>
    </div>
    <section className="card"><h3>Journal d’audit</h3>
      {audit.length ? <ul className="audit-list">{audit.map((event) => <li key={event.id}><strong>{event.label}</strong><p>{event.at || 'Date non fournie'} · Acteur : {event.actor || 'Non fourni'} · Compte effectif : {event.effectiveUser || 'Non fourni'}</p></li>)}</ul>
        : <p className="empty">Aucun événement d’audit fourni. Cela ne signifie pas qu’aucune action n’a eu lieu.</p>}
    </section>
    <section className="card"><h3>Sauvegardes et restauration</h3><p>Statut non fourni. La politique, l’infrastructure et les opérations relèvent du serveur ; aucune restauration n’est proposée sans procédure approuvée.</p></section>
  </DataState>;
}
