// Fixture de test uniquement : ce point d'entrée est exclu du build production.
import { createRoot } from 'react-dom/client';
import FrontendApp from '../src/app/FrontendApp.jsx';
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
createRoot(document.getElementById('root')).render(<FrontendApp connected
  user={{ id: 'ui-test-user', name: 'Compte de contrôle', role: 'Admin', identifier: 'ui-test' }}
  capabilities={{ canEditReport: true, canValidate: true, canEditExpenses: true, canManageAccounts: true, canAdminister: true, assignableRoles: ['Admin', 'Responsable'], exportFormats: ['pdf', 'xlsx'] }}
  data={{
    report: { id: 'ui-report', date: '2026-12-05', version: 1, locked: false, statusLabel: 'Brouillon',
      staff: [{ id: 'test-team', label: 'Équipe de contrôle', count: 0 }], equipmentGroups: { grues: [], engins: [] }, photos: [], completedSections: [] },
    reviewReports: [{ id: 'ui-review', date: '2026-12-05', version: 1, status: 'submitted', label: 'Rapport de contrôle', content: 'Contenu de contrôle · Sans données privées' }],
    expenses: [{ id: 'ui-expense', date: '2026-12-05', label: 'Ligne de contrôle', amount: '0', currency: '' }],
    accounts: [{ id: 'ui-target', name: 'Compte cible de contrôle', identifier: 'ui-target', role: 'Responsable', canEdit: true, canImpersonate: true }],
  }}
  actions={{ saveExpense: acknowledge, reviewReport: acknowledge, saveReportSection: acknowledge,
    login: acknowledge, saveAccount: acknowledge, startSupport: acknowledge, requestExport: acknowledge, saveConcrete: acknowledge }}
/>);
