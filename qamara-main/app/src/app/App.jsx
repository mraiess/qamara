import { useEffect, useReducer, useRef, useState } from 'react';
import AppShell from '../layouts/AppShell.jsx';
import HomePage from '../pages/HomePage.jsx';
import PendingPage from '../pages/PendingPage.jsx';
import StaffingPage from '../pages/StaffingPage.jsx';
import HistoryPage from '../pages/HistoryPage.jsx';
import PhotosPage from '../pages/PhotosPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import EquipmentPage from '../pages/EquipmentPage.jsx';
import ReportPreviewPage from '../pages/ReportPreviewPage.jsx';
import ExportsPage from '../pages/ExportsPage.jsx';
import AccountPage from '../pages/AccountPage.jsx';
import DemoAccountsPage from '../pages/DemoAccountsPage.jsx';
import ReadOnlyReportPage from '../pages/ReadOnlyReportPage.jsx';
import ConcretePage from '../pages/ConcretePage.jsx';
import ProgressPage from '../pages/ProgressPage.jsx';
import ValidationPage from '../pages/ValidationPage.jsx';
import ExpensesPage from '../pages/ExpensesPage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import AccountsPage from '../pages/AccountsPage.jsx';
import AdministrationPage from '../pages/AdministrationPage.jsx';
import { createDemoIdentity, demoIdentityReducer, getDemoCapabilities, visibleDemoReport } from '../features/demo-access/demo-access.js';
import { buildSessionReport } from '../features/reports/session-report.js';
import { useEquipmentEditor } from '../features/equipment/useEquipmentEditor.js';
import { prepareLocalPhoto } from '../services/local-photos.js';
import { movePhoto } from '../features/photos/photos.js';
import { createStaffDraft } from '../features/reports/staffing.js';
import { reportSections } from '../features/reports/report-summary.js';
import { loadHomeData } from '../services/demo-reports.js';
import { demoHistory, demoProgressUnits, units } from '../mocks/progress-history.js';
import { resolveProgressStages } from '../features/reports/progress.js';

const pageTitles = {
  home: 'Accueil', report: 'Rapport du jour', photos: 'Photographies',
  history: 'Historique', plus: 'Mon espace', dashboard: 'Tableau de bord',
  preview: 'Aperçu du rapport', exports: 'PDF et Excel',
  accounts: 'Comptes de démonstration',
  'user-accounts': 'Gestion des comptes', administration: 'Administration',
  validation: 'Validation des rapports', expenses: 'Dépenses', profile: 'Mon profil', login: 'Connexion',
};

function readRoute() {
  const route = window.location.hash.slice(1) || 'home';
  return pageTitles[route.split('/')[0]] ? route : 'home';
}

export default function App() {
  // Routes hash provisoires : retour navigateur et rechargement sans serveur de routes.
  // Pas de choix imposé pour les futures routes Inertia/API de Dev B.
  const [route, setRoute] = useState(readRoute);
  const [result, setResult] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);
  const [identity, dispatchIdentity] = useReducer(demoIdentityReducer, undefined, createDemoIdentity);
  const identityRef = useRef(identity);
  const capabilities = getDemoCapabilities(identity);
  // La référence est actualisée dès l'action de changement de parcours, avant
  // qu'un ancien décodage d'image puisse terminer dans le nouveau contexte.
  function changeIdentity(action) {
    identityRef.current = demoIdentityReducer(identityRef.current, action);
    dispatchIdentity(action);
  }
  const getAccess = () => ({ ...getDemoCapabilities(identityRef.current), epoch: identityRef.current.epoch });
  // Le brouillon vit au-dessus des pages : changer d'écran ne perd pas la saisie.
  // Le snapshot de result n'est modifié qu'après la validation locale du formulaire.
  const [staffDraft, setStaffDraft] = useState([]);
  const [chartSelection, setChartSelection] = useState({ unit: 0, stage: 0 });
  const [progressWorkspace, setProgressWorkspace] = useState();
  const equipmentEditor = useEquipmentEditor(getAccess);
  const photoUrls = useRef(new Set());
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const urls = photoUrls.current;
    return () => {
      mounted.current = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function updatePhotos(update, epoch = getAccess().epoch) {
    if (!getAccess().canEdit || getAccess().epoch !== epoch) return;
    setResult((previous) => {
      if (!getAccess().canEdit || getAccess().epoch !== epoch) return previous;
      return {
        ...previous,
        data: { ...previous.data, report: { ...previous.data.report, photos: update(previous.data.report.photos) } },
      };
    });
  }

  async function importPhotos(files) {
    const access = getAccess();
    if (!access.canEdit) return { errors: ['Parcours de démonstration en lecture seule.'], added: 0 };
    const errors = [];
    const prepared = [];
    for (const file of files) {
      try {
        const photo = await prepareLocalPhoto(file);
        if (!mounted.current || !getAccess().canEdit || getAccess().epoch !== access.epoch) {
          URL.revokeObjectURL(photo.url);
          break;
        }
        photoUrls.current.add(photo.url);
        prepared.push(photo);
      } catch (error) {
        errors.push(`${file.name} : ${error.message}`);
      }
    }
    const canFinish = mounted.current && getAccess().canEdit && getAccess().epoch === access.epoch;
    if (canFinish && prepared.length) updatePhotos((photos) => [...photos, ...prepared], access.epoch);
    if (!canFinish) {
      prepared.forEach((photo) => {
        URL.revokeObjectURL(photo.url);
        photoUrls.current.delete(photo.url);
      });
    }
    return { errors, added: canFinish ? prepared.length : 0 };
  }

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    // Ignorer les réponses après démontage (y compris le double montage StrictMode).
    let active = true;
    setResult({ status: 'loading', data: null });
    loadHomeData().then(
      (data) => {
        if (!active) return;
        setStaffDraft(createStaffDraft(data.report?.staff || []));
        equipmentEditor.initialize(data.report?.equipmentGroups);
        setResult({ status: 'ready', data });
      },
      () => active && setResult({ status: 'error', data: null }),
    );
    return () => { active = false; };
  }, [attempt]);

  const dirty = JSON.stringify(staffDraft) !== JSON.stringify(createStaffDraft(result.data?.report?.staff || []));
  const photoCount = result.data?.report?.photos.length || 0;
  useEffect(() => {
    if (!dirty && !photoCount && !equipmentEditor.dirty && !equipmentEditor.hasPhotos && !Object.values(progressWorkspace?.drafts || {}).some((draft) => draft.dirty)
      && !Object.values(equipmentEditor.pending).some(Boolean)) return;
    const warnOnClose = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnOnClose);
    return () => window.removeEventListener('beforeunload', warnOnClose);
  }, [dirty, photoCount, equipmentEditor.dirty, equipmentEditor.hasPhotos, equipmentEditor.pending, progressWorkspace]);

  const [page, section] = route.split('/');
  const visibleReport = result.data ? visibleDemoReport(result.data, identity) : null;
  const viewData = result.data && { ...result.data, report: visibleReport };
  // Le Responsable ne reçoit aucun snapshot du brouillon Admin dans ses pages.
  const visibleGroups = capabilities.canEdit ? equipmentEditor.groups : {
    grues: { saved: visibleReport?.equipmentGroups?.grues || [] },
    engins: { saved: visibleReport?.equipmentGroups?.engins || [] },
  };
  const sectionLabel = page === 'report' && reportSections.find(({ id }) => id === section)?.label;
  return (
    <AppShell route={route} title={sectionLabel || (page === 'report' && !capabilities.canEdit ? 'Rapport d’exemple' : pageTitles[page])} identity={identity} capabilities={capabilities}
      onEndSupport={() => {
        changeIdentity({ type: 'end-support' });
        window.location.hash = 'plus';
      }}>
      {result.status === 'loading' ? <p role="status">Chargement du rapport de démonstration…</p>
          : result.status === 'error' ? (
            <section className="card" role="alert">
              <h2>Impossible de charger le rapport</h2>
              <button className="btn outline" onClick={() => setAttempt((value) => value + 1)}>Réessayer</button>
            </section>
           ) : page === 'plus' ? (
             <AccountPage identity={identity} capabilities={capabilities}
               onChooseRole={(role) => changeIdentity({ type: 'choose-role', role })} />
           )
             : page === 'accounts' ? (
               <DemoAccountsPage capabilities={capabilities} onStartSupport={(targetId) => {
                 changeIdentity({ type: 'start-support', targetId });
                 window.location.hash = 'home';
               }} />
             )
              : page === 'validation' ? <ValidationPage selectedId={section} />
              : page === 'expenses' ? <ExpensesPage />
              : page === 'profile' ? <ProfilePage />
              : page === 'login' ? <LoginPage />
              : page === 'user-accounts' ? <AccountsPage />
              : page === 'administration' ? <AdministrationPage />
              : !visibleReport ? <p className="card empty">Aucun rapport disponible pour ce parcours de démonstration.</p>
             : page === 'home' ? <HomePage data={viewData} canEdit={capabilities.canEdit} />
              : page === 'preview' ? (
                <ReportPreviewPage mode={section} report={buildSessionReport(visibleReport, visibleGroups)}
                  readOnly={!capabilities.canEdit}
                  hasDrafts={capabilities.canEdit && (dirty || equipmentEditor.dirty || Object.values(equipmentEditor.pending).some(Boolean))} />
              )
              : page === 'exports' ? (capabilities.canEdit ? <ExportsPage /> : <section className="card empty"><h2>Exportation indisponible</h2><a className="btn outline" href="#preview">Consulter le rapport</a></section>)
                : page === 'dashboard' ? <DashboardPage selection={chartSelection} onSelect={(next) => setChartSelection({ ...next, stage: next.unit !== chartSelection.unit ? 0 : next.stage })}
                  units={units} stages={resolveProgressStages(demoProgressUnits[chartSelection.unit]).stages.map(({ label }) => label)} rows={demoHistory(chartSelection.unit, chartSelection.stage)} illustrative />
              : page === 'photos' ? (
                <PhotosPage key={`photos-${identity.epoch}`} photos={visibleReport.photos} readOnly={!capabilities.canEdit} onImport={importPhotos}
                  onRemove={(id) => {
                    if (!getAccess().canEdit) return;
                    const photo = result.data.report.photos.find((item) => item.id === id);
                    if (photo) {
                      URL.revokeObjectURL(photo.url);
                      photoUrls.current.delete(photo.url);
                    }
                    updatePhotos((photos) => photos.filter((item) => item.id !== id));
                  }}
                  onMove={(id, delta) => updatePhotos((photos) => movePhoto(photos, id, delta))}
                  onCaption={(id, caption) => updatePhotos((photos) => photos.map((photo) => photo.id === id ? { ...photo, caption } : photo))} />
              )
              : page === 'history' ? <HistoryPage reports={result.data.recentReports} selectedId={section} />
               : page === 'report' && section === 'beton' ? <ConcretePage key={identity.epoch} canEdit={capabilities.canEdit} />
                : page === 'report' && section === 'avancement' ? <ProgressPage key={`progress-${identity.epoch}`} units={demoProgressUnits}
                  report={{ ...visibleReport, version: 0, locked: !capabilities.canEdit }} canEdit={capabilities.canEdit}
                  initialWorkspace={capabilities.canEdit ? progressWorkspace : undefined}
                  onWorkspaceChange={capabilities.canEdit ? (workspace) => { if (getAccess().canEdit) setProgressWorkspace(workspace); } : undefined} />
               : page === 'report' && !capabilities.canEdit
                && (!section || reportSections.some(({ id }) => id === section)) ? (
                  <ReadOnlyReportPage report={buildSessionReport(visibleReport, visibleGroups)} section={section || 'effectifs'} />
                )
              : page === 'report' && ['grues', 'engins'].includes(section) ? (
                <EquipmentPage key={section} report={result.data.report} group={section} editor={equipmentEditor} />
              )
              : page === 'report' && (!section || section === 'effectifs') ? (
                <StaffingPage report={result.data.report} draft={staffDraft} dirty={dirty}
                  onChange={(next) => {
                    if (getAccess().canEdit) setStaffDraft(next);
                  }}
                  onSave={(staff) => {
                    if (!getAccess().canEdit) return;
                    setStaffDraft(createStaffDraft(staff));
                    setResult((previous) => ({
                      ...previous, data: { ...previous.data, report: { ...previous.data.report, staff } },
                    }));
                  }}
                  onReset={() => {
                    if (getAccess().canEdit) setStaffDraft(createStaffDraft(result.data.report.staff));
                  }} />
              ) : <PendingPage isProgress={route === 'report/avancement'} />}
    </AppShell>
  );
}
