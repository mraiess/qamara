// Transcribed from the supplied PDF, not verified current-day conditions.
const QAMARA_EQUIPMENT_REFERENCE = [
  ['PELLE CAT 320D','KHTIBARI MOHAMED',1],
  ['CHARGEURE VOLVO L120','OUAAKI ABDERRAHMAN',2],
  ['COMPACTEUR ROULEAU 2T','OUVRIER',3],
  ['COMPACTEUR ROULEAU 2T HAMM','OUVRIER',4],
  ['MANITTO','GEZO',5],
  ['GROUP 100 KVA N°01','',null],
  ['GROUP 100 KVA N°02','',null],
  ['GROUP 10 KVE (CHANTIER)',"Non utilisé en raison de l'énergie solaire",null],
  ['GROUP 10 KVE (CITE)','',9],
  ['POMPE BETON','BOUCHTA',10],
  ['PICK-UP 45702-B-6','HABCHAOUI YASSINE',11],
].map(([designation,operator,photo])=>({
  designation,operator,entryDate:'',status:'EN MARCHE',
  photo:photo?`../shared/equipment-assets/equipment-${photo}.jpg`:'',
}));
const QAMARA_PDF_PHOTOS = [1,2].map(i=>({
  url:`../shared/equipment-assets/site-${i}.jpg`,
  caption:'',width:573,height:i===1?429:430,
}));
const QAMARA_EQUIPMENT_SOURCE = 'Source : JOURNAL DU CHANTIER QAMARA.xlsx, Feuil3 (BGB 52 VILLAS), mise à jour : 23/08/2025. États repris de la source, non vérifiés au 30/11/2026. Dates d’entrée et photos absentes non renseignées.';
