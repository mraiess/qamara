// Sélecteur de parcours UI, PAS une authentification ni une autorisation.
// En production, Laravel fournira l'identité et autorisera chaque action.
export const demoRoles = ['Admin', 'Responsable', 'SuperAdmin'];
export const demoAccounts = [
  { id: 'demo-admin', name: 'Admin · Compte fictif', role: 'Admin' },
  { id: 'demo-responsable', name: 'Responsable · Compte fictif', role: 'Responsable' },
];

export function createDemoIdentity() {
  return { role: 'Admin', targetId: null, epoch: 0 };
}

export function getDemoCapabilities(identity) {
  const target = identity.role === 'SuperAdmin' && identity.targetId
    ? demoAccounts.find(({ id }) => id === identity.targetId) : null;
  const effectiveRole = identity.targetId ? target?.role : identity.role;
  return {
    effectiveRole: demoRoles.includes(effectiveRole) ? effectiveRole : null,
    canBrowse: demoRoles.includes(effectiveRole),
    canEdit: ['Admin', 'SuperAdmin'].includes(effectiveRole),
    canActAs: identity.role === 'SuperAdmin' && identity.targetId === null,
    target,
  };
}

export function demoIdentityReducer(state, action) {
  if (action.type === 'choose-role' && !state.targetId && demoRoles.includes(action.role) && state.role !== action.role) {
    return { role: action.role, targetId: null, epoch: state.epoch + 1 };
  }
  if (action.type === 'start-support' && getDemoCapabilities(state).canActAs
    && demoAccounts.some(({ id }) => id === action.targetId)) {
    return { ...state, targetId: action.targetId, epoch: state.epoch + 1 };
  }
  if (action.type === 'end-support' && state.targetId) {
    return { ...state, targetId: null, epoch: state.epoch + 1 };
  }
  return state;
}

export function visibleDemoReport(data, identity) {
  const capabilities = getDemoCapabilities(identity);
  if (!capabilities.canBrowse) return undefined;
  // Ne pas inventer la visibilité des brouillons (O04). Le parcours lecture seule
  // reçoit un jeu fictif validé séparé, jamais le brouillon Admin comme fallback.
  return capabilities.canEdit ? data.report : data.readOnlyReport;
}
