// Catalogue UI actuel (D18), remplaçable par le catalogue fourni par Laravel.
export const approvedProgressStages = [
  { id: 'foundation', label: 'Fondation' },
  { id: 'elevation_rdc', label: 'Élévation RDC' },
  { id: 'slab_rdc', label: 'Plancher RDC' },
  { id: 'elevation_r1', label: 'Élévation R+1' },
  { id: 'slab_r1', label: 'Plancher R+1' },
  { id: 'elevation_r2', label: 'Élévation R+2' },
  { id: 'slab_r2', label: 'Plancher R+2' },
  { id: 'elevation_r3', label: 'Élévation R+3' },
  { id: 'slab_r3', label: 'Plancher R+3' },
];
const currentProfiles = {
  bloc: approvedProgressStages.map(({ id }) => id),
  villa: approvedProgressStages.slice(0, 5).map(({ id }) => id),
};

export function resolveProgressStages(unit, catalog = approvedProgressStages) {
  const ids = unit && Object.hasOwn(unit, 'stageIds') ? unit.stageIds
    : Object.hasOwn(currentProfiles, unit?.type) ? currentProfiles[unit.type] : null;
  if (!Array.isArray(ids) || !Array.isArray(catalog)) return { stages: [], error: 'Type ou configuration des phases non fourni pour cette unité.' };
  const lookup = new Map(catalog.map((stage) => [stage.id, stage]));
  if (lookup.size !== catalog.length || new Set(ids).size !== ids.length
    || ids.some((id) => !lookup.has(id) || !lookup.get(id).label)) {
    return { stages: [], error: 'Configuration des phases incohérente. Aucun relevé ne peut être enregistré.' };
  }
  return { stages: ids.map((id) => lookup.get(id)), error: null };
}

export function createProgressDraft(unitId, stages, observations = [], version) {
  const values = Object.fromEntries(stages.map(({ id }) => {
    const value = observations.find((item) => item.unitId === unitId && item.stageId === id)?.value;
    return [id, value == null ? '' : String(value)];
  }));
  return { values, version, stageIds: stages.map(({ id }) => id), dirty: false };
}

export function validateProgressDraft(stages, values) {
  const errors = {};
  const entries = stages.map(({ id }) => {
    const text = String(values[id] ?? '').trim().replace(',', '.');
    if (text === '') return { stageId: id, percentage: null };
    const [whole, fraction = ''] = text.split('.');
    const integer = whole.replace(/^0+(?=\d)/, '');
    // Comparaison décimale exacte : Number() arrondirait 100.000...001 à 100.
    if (!/^\d+(?:\.\d+)?$/.test(text) || integer.length > 3
      || Number(integer) > 100 || (Number(integer) === 100 && /[1-9]/.test(fraction))) {
      errors[id] = 'Saisissez un pourcentage de 0 à 100, ou laissez vide si inconnu.';
    }
    return { stageId: id, percentage: text };
  });
  return { entries: Object.keys(errors).length ? null : entries, errors };
}

export function filterProgressUnits(units, search = '', type = 'all') {
  const fold = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr');
  const query = fold(search.trim());
  return units.filter((unit) => (type === 'all' || unit.type === type) && fold(unit.label).includes(query));
}
