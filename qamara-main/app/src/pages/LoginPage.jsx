import { useState } from 'react';
import Button from '../components/Button.jsx';
import CompanyLogo from '../components/CompanyLogo.jsx';
import Icon from '../components/Icon.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function LoginPage({ onLogin }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const action = useServerAction();
  return <>
    <aside className="login-brand">
      <div className="login-brand-content">
        <div className="login-logo-frame"><CompanyLogo className="login-logo" /></div>
        <p>Centralisez le suivi, la gestion et les opérations de votre chantier QAMARA.</p>
      </div>
      <p className="login-brand-footer">SBTH Construction · Espace professionnel</p>
    </aside>
    <section className="auth-card" aria-labelledby="login-title">
    <h2 id="login-title">Se connecter</h2><p>Accéder au journal de chantier QAMARA.</p>
    <form onSubmit={async (event) => {
      event.preventDefault();
      if (!onLogin) return;
      const confirmed = await action.run(onLogin, { identifier, password }, 'Connexion confirmée par le serveur.');
      if (confirmed) setPassword('');
    }}>
      <label className="field"><span>Identifiant</span><input id="login-identifier" autoComplete="username" required value={identifier} disabled={action.busy} onChange={(event) => setIdentifier(event.target.value)} /></label>
      <div className="field password-field">
        <label htmlFor="login-password">Mot de passe</label>
        <div className="password-input">
          <input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password" required value={password} disabled={action.busy} onChange={(event) => setPassword(event.target.value)} />
          <button className="password-toggle" type="button" aria-controls="login-password"
            aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={visible}
            disabled={action.busy} onClick={() => setVisible(!visible)}>
            <Icon name={visible ? 'eye-off' : 'eye'} />
          </button>
        </div>
      </div>
      <div className="page-actions"><Button variant="primary" type="submit" disabled={!onLogin || action.busy}>{action.busy ? 'Connexion…' : 'Se connecter'}</Button></div>
      <p role="status" className="form-feedback">{action.message}</p>
    </form>
    {!onLogin && <p className="notice">Serveur non raccordé : connexion indisponible. Aucun identifiant n’est envoyé ni conservé dans le navigateur.</p>}
    <p className="small">Pour récupérer l’accès, contactez votre administrateur. Aucun parcours de récupération non approuvé n’est proposé.</p>
  </section>
  </>;
}
