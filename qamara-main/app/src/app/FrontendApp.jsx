import { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell.jsx';
import DataState from '../components/DataState.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import HomePage from '../pages/HomePage.jsx';
import ValidationPage from '../pages/ValidationPage.jsx';
import ExpensesPage from '../pages/ExpensesPage.jsx';
import ConcretePage from '../pages/ConcretePage.jsx';
import ProgressPage from '../pages/ProgressPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import AccountsPage from '../pages/AccountsPage.jsx';
import AdministrationPage from '../pages/AdministrationPage.jsx';
import ServerReportPage from '../pages/ServerReportPage.jsx';
import ServerPhotosPage from '../pages/ServerPhotosPage.jsx';
import ServerExportsPage from '../pages/ServerExportsPage.jsx';
import ServerPreviewPage from '../pages/ServerPreviewPage.jsx';
import HistoryPage from '../pages/HistoryPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import { reportSections } from '../features/reports/report-summary.js';
import { useServerAction } from '../features/shared/useServerAction.js';
import { resolveProgressStages } from '../features/reports/progress.js';

const titles = { home: 'Accueil', report: 'Rapport', photos: 'Photographies', history: 'Historique', dashboard: 'Tableau de bord',
  plus: 'Mon espace', validation: 'Validation des rapports', expenses: 'Dépenses', login: 'Connexion',
  accounts: 'Gestion des comptes', administration: 'Administration', exports: 'PDF et Excel', preview: 'Aperçu du rapport' };

/** Entrée React indépendante du transport. Dev B fournit des props issues de la
 * session serveur (Inertia ou adaptateur API), jamais des fixtures de secours.
 */
export default function FrontendApp({ user = null, data = {}, capabilities = {}, actions = {}, status = 'ready', connected = false, support = null }) {
  const readRoute = () => typeof window === 'undefined' ? 'home' : window.location.hash.slice(1) || 'home';
  const [route, setRoute] = useState(readRoute);
  const [selection, setSelection] = useState({ unit: 0, stage: 0 });
  const [drafts, setDrafts] = useState({});
  const supportAction = useServerAction();
  useEffect(() => {
    const navigate = () => setRoute(readRoute());
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const [page, rawSection] = route.split('/');
  let section;
  try { section = rawSection ? decodeURIComponent(rawSection) : undefined; } catch { section = undefined; }
  const report = data.report;
  const canExport = ['Admin', 'SuperAdmin'].includes(user?.role) && Boolean(capabilities.exportFormats?.length);
  const canEdit = capabilities.canEditReport === true && report?.locked === false;
  const sourceKey = `${user?.id || 'anonymous'}-${support?.id || ''}`;
  const draftKey = `${sourceKey}-${report?.id || ''}-${section || 'effectifs'}`;
  const dirty = Object.values(drafts).some((draft) => draft.dirty);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  let content;
  switch (page) {
    case 'login': content = <LoginPage onLogin={actions.login} />; break;
    case 'plus': content = <ProfilePage user={user} canExport={canExport} onLogout={actions.logout} support={support} onEndSupport={actions.endSupport} />; break;
    case 'validation': content = <ValidationPage reports={data.reviewReports} selectedId={section} canValidate={capabilities.canValidate === true} onDecision={actions.reviewReport} />; break;
    case 'expenses': content = <ExpensesPage expenses={data.expenses} canEdit={capabilities.canEditExpenses === true} onSave={actions.saveExpense}
      initialDraft={drafts[`${sourceKey}-expenses`]?.expense} onDraftChange={(draft) => setDrafts((previous) => {
        const next = { ...previous };
        if (draft.dirty) next[`${sourceKey}-expenses`] = draft;
        else delete next[`${sourceKey}-expenses`];
        return next;
      })} />; break;
    case 'accounts': content = <AccountsPage accounts={data.accounts} allowedRoles={capabilities.assignableRoles?.filter((role) => role !== 'SuperAdmin')} canManage={capabilities.canManageAccounts === true} onSave={actions.saveAccount} onStartSupport={user?.role === 'SuperAdmin' && !support ? actions.startSupport : undefined} />; break;
    case 'administration': content = <AdministrationPage status={connected && !capabilities.canAdminister ? 'forbidden' : 'ready'} project={data.project} audit={data.audit} />; break;
    case 'report':
      content = section === 'beton' ? <ConcretePage key={`${sourceKey}-${report?.id || ''}`} value={report?.concrete?.situation} canEdit={canEdit} onSave={actions.saveConcrete} />
        : section === 'avancement' ? <ProgressPage key={draftKey} units={data.units} stages={data.stages} observations={report?.progress} report={report} canEdit={canEdit} onSave={actions.saveProgress}
          initialWorkspace={drafts[draftKey]?.workspace} onWorkspaceChange={(workspace) => setDrafts((previous) => previous[draftKey]?.workspace === workspace ? previous : {
            ...previous, [draftKey]: { workspace, dirty: Object.values(workspace.drafts).some((draft) => draft.dirty) },
          })} />
          : <ServerReportPage key={draftKey} report={report} section={section || 'effectifs'} canEdit={canEdit} onSave={actions.saveReportSection} equipmentStatuses={data.equipmentStatuses}
            initialDraft={drafts[draftKey]} onDraftChange={(draft) => setDrafts((previous) => {
              const next = { ...previous };
              if (!draft.dirty) delete next[draftKey];
              else next[draftKey] = { version: previous[draftKey]?.version ?? report?.version, ...draft };
              return next;
            })} />;
      break;
    case 'photos': content = <ServerPhotosPage photos={report?.photos} canEdit={canEdit} onUpload={actions.uploadPhotos} onRemove={actions.removePhoto} onUpdate={actions.updatePhoto} />; break;
    case 'exports': content = <ServerExportsPage canExport={canExport} report={report} onExport={actions.requestExport} formats={capabilities.exportFormats} />; break;
    case 'preview': content = <ServerPreviewPage canExport={canExport} report={report} units={data.units} stages={data.stages} />; break;
    case 'history': content = <HistoryPage reports={data.historyReports} selectedId={section} illustrative={false} />; break;
    case 'dashboard': content = <DashboardPage selection={selection} onSelect={(next) => setSelection({ ...next, stage: next.unit !== selection.unit ? 0 : next.stage })}
      units={data.units?.map(({ label }) => label)} stages={resolveProgressStages(data.units?.[selection.unit], data.stages).stages.map(({ label }) => label)} rows={data.history?.[selection.unit]?.[selection.stage]} />; break;
    case 'home': content = report ? <HomePage data={{ report, recentReports: data.historyReports || [] }} canExport={canExport} canEdit={canEdit} illustrative={false} />
      : <><section className="card"><h2>Journal de chantier</h2><p>Aucun rapport disponible.</p><p>Le rapport du chantier sera affiché dès que les données autorisées seront fournies.</p><a className="btn primary" href="#report">Ouvrir les sections du rapport</a></section><SectionNavigation /><ProfilePage user={user} /></>; break;
    default: content = <section className="card"><h2>Page introuvable</h2><a className="btn outline" href="#home">Retour à l’accueil</a></section>;
  }
  const title = page === 'report' ? reportSections.find(({ id }) => id === section)?.label || titles.report : titles[page] || 'Page introuvable';
  return <AppShell route={route} title={title} development={false}
    capabilities={{ effectiveRole: user?.role }} support={support}
    onEndSupport={actions.endSupport && !supportAction.busy ? () => supportAction.run(actions.endSupport, undefined, 'Fin de support confirmée.') : undefined}>
    {!connected && <p className="notice" role="status"><strong>Serveur non raccordé.</strong> Les pages sont consultables ; les données et actions manquantes sont signalées. Aucune sauvegarde serveur n’est effectuée.</p>}
    {supportAction.message && <p role="status">{supportAction.message}</p>}
    <DataState status={page === 'login' ? 'ready' : status} onRetry={actions.reload}><div key={sourceKey}>{content}</div></DataState>
  </AppShell>;
}
