import { demoRoles } from '../features/demo-access/demo-access.js';

export default function AccountPage({ identity, capabilities, onChooseRole }) {
  return (
    <>
      <section className="card">
        <h2>Mon espace · Démonstration</h2>
        <p className="notice">Ce sélecteur change seulement le parcours de l’interface.
          Il ne connecte personne, n’attribue aucun droit réel et ne modifie aucun compte.</p>
        <dl className="account-summary">
          <dt>Parcours choisi</dt><dd>{identity.role} · démo</dd>
          <dt>Parcours effectif</dt><dd>{capabilities.effectiveRole} · démo</dd>
          <dt>Mode</dt><dd>{capabilities.canEdit ? 'Édition locale des exemples' : 'Consultation d’un exemple validé distinct'}</dd>
        </dl>
        <label className="field" htmlFor="demo-role"><span>Choisir un parcours de démonstration</span>
          <select id="demo-role" value={identity.role} disabled={Boolean(identity.targetId)}
            onChange={(event) => onChooseRole(event.target.value)}>
            {demoRoles.map((role) => <option value={role} key={role}>{role}</option>)}
          </select>
        </label>
        {identity.targetId && <p className="notice">Terminez la simulation « Agir en tant que » avec le bouton du bandeau avant de changer de parcours.</p>}
        <p className="small">Les saisies Admin restent en mémoire quand vous changez de parcours. Le Responsable consulte un exemple distinct, sans voir ces brouillons.
          Recharger la page restaure le parcours Admin et réinitialise toute la démonstration.</p>
      </section>
      <section className="card stack">
        <h2>Documents et vues</h2>
        <a className="btn outline" href="#preview">Aperçu du rapport</a>
        {capabilities.canEdit && <a className="btn outline" href="#exports">PDF et Excel</a>}
        <a className="btn outline" href="#dashboard">Évolution des bâtiments</a>
        <a className="btn outline" href="#validation">Validation des rapports</a>
        <a className="btn outline" href="#expenses">Dépenses</a>
        <a className="btn outline" href="#profile">Mon profil · Écran à raccorder</a>
        <a className="btn outline" href="#login">Connexion · Écran à raccorder</a>
        {capabilities.canActAs && <a className="btn primary" href="#accounts">Comptes fictifs · Agir en tant que</a>}
        <a className="btn outline" href="#user-accounts">Gestion des comptes · Écran à raccorder</a>
        <a className="btn outline" href="#administration">Administration</a>
      </section>
      <p className="notice">Connexion, mots de passe, gestion réelle des comptes, consentement, durée des sessions de support et audit serveur restent à réaliser avec Laravel.</p>
    </>
  );
}
