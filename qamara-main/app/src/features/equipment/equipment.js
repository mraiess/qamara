export const equipmentGroupLabels = { grues: 'État des grues', engins: 'Engins et matériel roulant' };
// Options de démo reprises du preview, pas une nomenclature métier approuvée (O08).
export const demoEquipmentStatuses = ['En marche', 'En panne', 'En maintenance'];
const editableFields = new Set(['designation', 'operator', 'entryDate', 'status', 'photo']);

export function createEquipmentItem() {
  return { id: `equipment-${crypto.randomUUID()}`, designation: '', operator: '', entryDate: '', status: '', photo: null };
}

export function createEquipmentState(groups = {}) {
  return Object.fromEntries(Object.keys(equipmentGroupLabels).map((group) => [
    group, { saved: structuredClone(groups[group] || []), draft: structuredClone(groups[group] || []) },
  ]));
}

export function validateEquipment(items) {
  const errors = {};
  for (const item of items) {
    const fields = {};
    // Un champ absent reste absent : aucune date actuelle, aucun état "En marche"
    // par défaut. Ni caractère obligatoire, ni limite métier ne sont inventés ici.
    if (item.entryDate) {
      const date = new Date(`${item.entryDate}T12:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.entryDate) || Number.isNaN(date.getTime())
        || date.toISOString().slice(0, 10) !== item.entryDate) {
        fields.entryDate = 'Choisissez une date valide ou laissez ce champ vide.';
      }
    }
    if (item.status && !demoEquipmentStatuses.includes(item.status)) {
      fields.status = 'Choisissez un état proposé pour la démo ou « Non renseigné ».';
    }
    if (Object.keys(fields).length) errors[item.id] = fields;
  }
  return errors;
}

export function equipmentReducer(state, action) {
  if (action.type === 'initialize') return createEquipmentState(action.groups);
  if (!Object.hasOwn(equipmentGroupLabels, action.group)) return state;
  const group = state[action.group];
  if (action.type === 'add') {
    if (!action.item?.id || group.draft.some(({ id }) => id === action.item.id)) return state;
    return { ...state, [action.group]: { ...group, draft: [...group.draft, structuredClone(action.item)] } };
  }
  if (action.type === 'change') {
    if (!editableFields.has(action.field) || !group.draft.some(({ id }) => id === action.id)) return state;
    return {
      ...state,
      [action.group]: { ...group, draft: group.draft.map((item) => item.id === action.id ? { ...item, [action.field]: action.value } : item) },
    };
  }
  if (action.type === 'save') {
    if (Object.keys(validateEquipment(group.draft)).length) return state;
    return { ...state, [action.group]: { ...group, saved: structuredClone(group.draft) } };
  }
  if (action.type === 'reset') {
    return { ...state, [action.group]: { ...group, draft: structuredClone(group.saved) } };
  }
  return state;
}

export function isEquipmentDirty(group) {
  return JSON.stringify(group.draft) !== JSON.stringify(group.saved);
}
