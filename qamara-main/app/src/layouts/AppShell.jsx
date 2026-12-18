import { useEffect, useRef } from 'react';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Button from '../components/Button.jsx';
import CompanyLogo from '../components/CompanyLogo.jsx';

const navigation = [
  ['home', 'Accueil'], ['dashboard', 'Tableau de bord'], ['report', 'Rapport'], ['photos', 'Photos'],
  ['history', 'Historique'], ['plus', 'Plus'],
];

export default function AppShell({ route, title, children, identity = {}, capabilities = {}, onEndSupport, development = true, support = null }) {
  const heading = useRef(null);
  const content = useRef(null);

  useEffect(() => {
    // Navigation clavier : annoncer le nouvel écran et repartir en haut du contenu.
    content.current.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [route]);

  const currentPage = route.split('/')[0];
  // Connexion publique : aucun menu de l'application, sur téléphone comme desktop.
  if (currentPage === 'login') {
    return <main className="login-main" id="main-content" ref={content} tabIndex={-1}>
      <h1 className="sr-only" ref={heading} tabIndex={-1}>{title}</h1>
      {children}
    </main>;
  }
  const activePage = ['accounts', 'support-demo', 'administration', 'validation', 'expenses', 'login'].includes(currentPage) ? 'plus' : ['preview', 'exports'].includes(currentPage) ? 'report' : currentPage;
  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        content.current.focus();
      }}>Aller au contenu</a>
        <header className="site-header">
          <CompanyLogo className="header-logo" />
          <div className="site-heading">
            <span className="brand-name">QAMARA BEACHE<br />Journal de chantier</span>
            <div className="head-row">
              <h1 ref={heading} tabIndex={-1}>{title}</h1>
              <StatusBadge>{development ? `${capabilities.effectiveRole} · démo` : capabilities.effectiveRole || 'Non connecté'}</StatusBadge>
            </div>
          </div>
          <a className="avatar" href="#plus" aria-label={`Ouvrir Mon espace${development ? ' · Parcours de développement' : ''}`}>{capabilities.effectiveRole?.[0] || '?'}</a>
        </header>
        <main className="main" id="main-content" ref={content} tabIndex={-1}>
          {development && <p className="notice">Données fictives · Aucun compte connecté · Aucune sauvegarde serveur</p>}
          {identity.targetId && <aside className="demo-support-banner" role="status" aria-label="Simulation Agir en tant que">
            <div><strong>Simulation locale : SuperAdmin agit en tant que {capabilities.effectiveRole}</strong>
              <p>Aucun compte réel ni session serveur.</p></div>
            <Button onClick={onEndSupport}>Revenir au SuperAdmin</Button>
          </aside>}
          {!development && support && <aside className="demo-support-banner" role="status" aria-label="Session de support active">
            <div><strong>Support : {support.actorName || 'Acteur non fourni'} agit en tant que {support.targetName || 'Compte non fourni'}</strong>
              <p>Les actions suivent les droits du compte effectif.</p></div>
            <Button disabled={!onEndSupport} onClick={onEndSupport}>Revenir au compte initial</Button>
          </aside>}
          {children}
        </main>
        <nav className="nav" aria-label="Navigation principale">
          {navigation.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={activePage === id ? 'active' : undefined}
              aria-current={activePage === id ? 'page' : undefined} aria-label={label}>
              <Icon name={id === 'dashboard' ? 'progress' : id} /><span className={id === 'dashboard' ? 'nav-long-label' : undefined}>{label}</span>{id === 'dashboard' && <span className="nav-short-label" aria-hidden="true">Suivi</span>}
            </a>
          ))}
          <p className="nav-caption">QAMARA BEACHE<br />Journal de chantier{development && <><br /><br />Frontend en développement</>}</p>
        </nav>
    </>
  );
}
