import { useEffect, useReducer, useRef, useState } from 'react';
import { createEquipmentState, createEquipmentItem, equipmentReducer, isEquipmentDirty } from './equipment.js';
import { prepareLocalPhoto } from '../../services/local-photos.js';

/** Éditeur local partagé par les deux pages, conservé au niveau de App.
 * Dev B : les snapshots sont en mémoire, ce n'est ni un endpoint ni une sauvegarde.
 */
export function useEquipmentEditor(getAccess) {
  const [groups, dispatch] = useReducer(equipmentReducer, undefined, createEquipmentState);
  const [pending, setPending] = useState({});
  const readingGroups = useRef(new Set());
  const urls = useRef(new Set());
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const allocated = urls.current;
    return () => {
      mounted.current = false;
      allocated.forEach((url) => URL.revokeObjectURL(url));
      allocated.clear();
    };
  }, []);

  useEffect(() => {
    // Une photo retirée du brouillon peut encore servir au snapshot : la garder
    // jusqu'à une nouvelle conservation ou une annulation. Ne pas casser "Annuler".
    const referenced = new Set(Object.values(groups).flatMap(({ saved, draft }) => (
      [...saved, ...draft].map((item) => item.photo?.url).filter(Boolean)
    )));
    for (const url of urls.current) {
      if (!referenced.has(url)) {
        URL.revokeObjectURL(url);
        urls.current.delete(url);
      }
    }
  }, [groups]);

  function change(group, id, field, value) {
    if (!getAccess().canEdit || readingGroups.current.has(group)) return;
    dispatch({ type: 'change', group, id, field, value });
  }

  async function replacePhoto(group, id, file) {
    const access = getAccess();
    if (!access.canEdit || readingGroups.current.has(group)) return false;
    readingGroups.current.add(group);
    setPending((previous) => ({ ...previous, [group]: true }));
    try {
      const photo = await prepareLocalPhoto(file);
      if (!mounted.current || !getAccess().canEdit || getAccess().epoch !== access.epoch) {
        URL.revokeObjectURL(photo.url);
        return false;
      }
      urls.current.add(photo.url);
      dispatch({ type: 'change', group, id, field: 'photo', value: photo });
      return true;
    } finally {
      readingGroups.current.delete(group);
      if (mounted.current) setPending((previous) => ({ ...previous, [group]: false }));
    }
  }

  function commit(type, group) {
    // Une seule lecture par groupe ; ne pas sauvegarder/annuler au milieu d'un décodage.
    if (getAccess().canEdit && !readingGroups.current.has(group)) dispatch({ type, group });
  }

  return {
    groups, pending, change, replacePhoto,
    add: (group) => {
      if (getAccess().canEdit && !readingGroups.current.has(group)) dispatch({ type: 'add', group, item: createEquipmentItem() });
    },
    initialize: (initial) => dispatch({ type: 'initialize', groups: initial }),
    save: (group) => commit('save', group),
    reset: (group) => commit('reset', group),
    dirty: Object.values(groups).some(isEquipmentDirty),
    hasPhotos: Object.values(groups).some(({ saved, draft }) => [...saved, ...draft].some((item) => item.photo)),
  };
}
