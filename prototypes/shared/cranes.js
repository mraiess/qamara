// Local user-supplied reference photos, separate from daily site photographs.
const craneAssetBase = new URL('crane-assets/', document.currentScript.src);
const QAMARA_CRANES = Array.from({length:4},(_,i)=>({
  designation:`Grue ${String(i+1).padStart(2,'0')}`,
  photo:i ? new URL(`grue-${i+1}.jpg`,craneAssetBase).href : '',
  operator:'',
  entryDate:'',
}));
