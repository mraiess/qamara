import { useState } from 'react';
import Button from '../components/Button.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function LoginPage({ onLogin }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const action = useServerAction();
  return <section className="card auth-card">
    <strong className="mark">SBTH</strong><h2>Se connecter</h2><p>Accéder au journal de chantier QAMARA.</p>
    <form onSubmit={async (event) => {
      event.preventDefault();
      if (!onLogin) return;
      const confirmed = await action.run(onLogin, { identifier, password }, 'Connexion confirmée par le serveur.');
      if (confirmed) setPassword('');
    }}>
      <label className="field"><span>Identifiant</span><input id="login-identifier" autoComplete="username" required value={identifier} disabled={action.busy} onChange={(event) => setIdentifier(event.target.value)} /></label>
      <label className="field"><span>Mot de passe</span><input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password" required value={password} disabled={action.busy} onChange={(event) => setPassword(event.target.value)} /></label>
      <Button aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Masquer' : 'Afficher'} le mot de passe</Button>
      <div className="page-actions"><Button variant="primary" type="submit" disabled={!onLogin || action.busy}>{action.busy ? 'Connexion…' : 'Se connecter'}</Button></div>
      <p role="status" className="form-feedback">{action.message}</p>
    </form>
    {!onLogin && <p className="notice">Serveur non raccordé : connexion indisponible. Aucun identifiant n’est envoyé ni conservé dans le navigateur.</p>}
    <p className="small">Pour récupérer l’accès, contactez votre administrateur. Aucun parcours de récupération non approuvé n’est proposé.</p>
  </section>;
}
