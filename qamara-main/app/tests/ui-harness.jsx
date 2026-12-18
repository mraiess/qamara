// Fixture de test uniquement : ce point d'entrée est exclu du build production.
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import FrontendApp from '../src/app/FrontendApp.jsx';
import { approvedProgressStages } from '../src/features/reports/progress.js';
import '../src/styles/app.css';

const control = { mode: 'ok', calls: 0, release: null };
window.qamaraTest = control;
async function acknowledge() {
  control.calls += 1;
  if (control.mode === 'pending') await new Promise((resolve) => { control.release = resolve; });
  if (control.mode === 'noack') return undefined;
  if (!['ok', 'pending'].includes(control.mode)) throw Object.assign(new Error('Test contrôlé'), { code: control.mode });
  return { ok: true };
}
function Harness() {
  const [readOnly, setReadOnly] = useState(false);
  const [role, setRole] = useState('Admin');
  const [support, setSupport] = useState(null);
  const [exportFormats, setExportFormats] = useState(['pdf', 'xlsx']);
  const [locked, setLocked] = useState(false);
  const [reportStatus, setReportStatus] = useState('draft');
  const [version, setVersion] = useState(1);
  const [customStageIds, setCustomStageIds] = useState(['foundation', 'custom']);
  const [progress, setProgress] = useState([{ unitId: 'ui-bloc', stageId: 'foundation', value: 0 }]);
  const [staff, setStaff] = useState([{ id: 'test-team', label: 'Équipe de contrôle', count: 0 }]);
  const [equipmentGroups, setEquipmentGroups] = useState({ grues: [], engins: [] });
  const [photos, setPhotos] = useState([]);
  control.setStaff = setStaff;
  control.setReadOnly = setReadOnly;
  control.setRole = setRole;
  control.setSupport = setSupport;
  control.setExportFormats = setExportFormats;
  control.setLocked = setLocked;
  control.setReportStatus = setReportStatus;
  control.setVersion = setVersion;
  control.setCustomStageIds = setCustomStageIds;
  return <FrontendApp connected
  user={{ id: 'ui-test-user', name: 'Compte de contrôle', role: readOnly ? 'Responsable' : role, identifier: 'ui-test' }}
  support={support}
  capabilities={{ canEditReport: !readOnly, canValidate: true, canEditExpenses: true, canManageAccounts: true, canAdminister: true, assignableRoles: ['Admin', 'Responsable', 'SuperAdmin'], exportFormats }}
  data={{
    report: { id: 'ui-report', date: '2026-12-05', version, locked, progress, status: reportStatus, statusLabel: reportStatus === 'validated' ? 'Validé' : 'Brouillon',
      staff, equipmentGroups, photos, completedSections: [] },
    reviewReports: [{ id: 'ui-review', date: '2026-12-05', version: 1, status: 'submitted', label: 'Rapport de contrôle', content: 'Contenu de contrôle · Sans données privées' }],
    expenses: [{ id: 'ui-expense', date: '2026-12-05', label: 'Ligne de contrôle', amount: '0', currency: '' }],
    accounts: [{ id: 'ui-target', name: 'Compte cible de contrôle', identifier: 'ui-target', role: 'Responsable', canEdit: true, canImpersonate: true }],
    units: [
      { id: 'ui-bloc', label: 'BLOC de contrôle', type: 'bloc' },
      { id: 'ui-villa', label: 'VILLA de contrôle', type: 'villa' },
      { id: 'ui-custom', label: 'Unité personnalisée', stageIds: customStageIds },
    ],
    stages: [...approvedProgressStages, { id: 'custom', label: 'Phase de contrôle supplémentaire' }],
  }}
  actions={{ saveExpense: acknowledge, reviewReport: acknowledge, saveReportSection: async (payload) => {
    control.lastSectionPayload = structuredClone(payload);
    const result = await acknowledge();
    if (result?.ok) {
      if (payload.section === 'effectifs') setStaff(payload.values);
      else setEquipmentGroups((previous) => ({ ...previous, [payload.section]: payload.values }));
      setVersion((previous) => previous + 1);
    }
    return result;
  },
    uploadPhotos: async (files) => {
      control.lastPhotoNames = files.map((file) => file.name);
      const result = await acknowledge();
      if (result?.ok) setPhotos((previous) => [...previous, ...files.map((file) => ({
        id: crypto.randomUUID(), url: URL.createObjectURL(file), caption: file.name,
      }))]);
      return result;
    },
    login: acknowledge, saveAccount: acknowledge, startSupport: acknowledge, requestExport: acknowledge, saveConcrete: acknowledge,
    saveProgress: async (payload) => {
      control.lastProgressPayload = structuredClone(payload);
      const result = await acknowledge();
      if (result?.ok) {
        setProgress((previous) => [...previous.filter(({ unitId }) => unitId !== payload.unitId),
          ...payload.entries.map(({ stageId, percentage }) => ({ unitId: payload.unitId, stageId, value: percentage }))]);
        setVersion((previous) => previous + 1);
      }
      return result;
    },
  }}
/>;
}
createRoot(document.getElementById('root')).render(<Harness />);
