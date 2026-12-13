// Volumes du preview, identités fictives. Aucun nom d'opérateur, immatriculation
// ou état historique du PDF n'est présenté comme une observation du jour.
const emptyItem = (id, designation) => ({
  id, designation, operator: '', entryDate: '', status: '', photo: null,
});

export const equipmentGroups = {
  grues: Array.from({ length: 4 }, (_, index) => emptyItem(`crane-${index + 1}`, `Grue ${String(index + 1).padStart(2, '0')}`)),
  engins: [
    'Pelle de démonstration', 'Chargeuse de démonstration', 'Compacteur 01', 'Compacteur 02',
    'Chariot de démonstration', 'Groupe électrogène 01', 'Groupe électrogène 02',
    'Groupe électrogène chantier', 'Groupe électrogène cité', 'Pompe à béton', 'Pick-up de démonstration',
  ].map((name, index) => emptyItem(`machine-${index + 1}`, name)),
};
