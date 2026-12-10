// Local user-supplied reference photos, separate from daily site photographs.
const QAMARA_CRANES = Array.from({length:4},(_,i)=>({
  designation:`Grue ${String(i+1).padStart(2,'0')}`,
  photo:i ? `../shared/equipment-assets/crane-${i+1}.jpg` : '',
  operator:'',
  entryDate:'',
}));
