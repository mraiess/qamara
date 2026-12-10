/* Print-template V2 study. Live demo values or explicit source-example mode; no backend. */
const reportV2Base = new URL('.', document.currentScript.src).href;
const reportV2Reference = REPORT_V2_REFERENCE;
const reportV2Meta = new Map();
let reportV2SourceMode = typeof state === 'undefined';
let reportV2ActualSize = false;
let reportV2Observer;
let reportV2Hydration = 0;
const reportV2Stages = ['Fondation', 'Élévation RDC', 'Plancher RDC', 'Élévation R+1', 'Plancher R+1'];
const reportV2Units = ['BLOC A','BLOC BG','BLOC BD','BLOC C','BLOC C1','BLOC C2','BLOC D','BLOC D1','BLOC TW G','BLOC TW D',
  ...Array.from({length:6},(_,i)=>'VILLA JU '+(i+1)),
  ...Array.from({length:6},(_,i)=>'VILLA ISO '+(i+1))];
const reportV2Foundation = [30,15,0,15,15,10,15,0,10,15,10,10,10,10,10,10,0,0,0,0,0,0];
const reportV2Teams = [
  {name:'Équipe EMMAKHLI OMAR',count:26,rows:[['Chef d’équipe',1],['Traceur',1],['Boiseur',14],['Aide boiseur',0],['Maçon',3],['Ouvrier',7]]},
  {name:'Équipe Divers',count:16,rows:[['Magasinier',1],['Pointeur',1],['Menuisier',1],['Aide magasinier',1],['Ouvrier (aide topo)',1],['Femme de ménage',1],['Chauffeur pick-up',1],['Ferrailleur',2],['Aide pompe',0],['Nettoyage site',1],['Grutier',3],['Soudeur',1],['Électricien',1],['Mécanicien',1]]},
  {name:'Équipe Mensuels',count:7,rows:[['Chauffeur engin',1],['Chauffeur engin',1],['Chef d’équipe',1],['Grutier',2],['Topographe',1],['Chauffeur engin',1]]},
  {name:'Équipe Sécurité',count:7,rows:[['Gardien',7]]},
];
const reportV2Escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reportV2Date = date => new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'long',year:'numeric'}).format(new Date(date+'T12:00:00'));
const reportV2Asset = file => new URL(file,reportV2Base).href;
for (const image of [reportV2Reference.logo,reportV2Reference.cover,...reportV2Reference.photos]) {
  reportV2Meta.set(reportV2Asset(image.file),{width:image.width,height:image.height});
}

function reportV2Model() {
  if (reportV2SourceMode || typeof state === 'undefined') {
    return {date:reportV2Reference.date,author:'',staff:[26,16,7,7],
      progress:reportV2Foundation.map(value=>[value,0,0,0,0]),
      photos:QAMARA_PDF_PHOTOS.map(photo=>({...photo})),
      source:true,betonInactive:false};
  }
  return {date:state.date,author:'Compte SBTH · Démonstration',staff:[...state.staff],
    progress:state.progress.map(row=>[...row]),
    photos:state.photos.map(photo=>({...photo,...(reportV2Meta.get(photo.url)||{})})),
    source:false,betonInactive:state.betonInactive};
}

function reportV2PhotoGroups(photos) {
  const groups=[];
  for (let i=0;i<photos.length;i++) {
    const photo=photos[i], next=photos[i+1];
    // The DOCX places full-width landscapes in pairs and tall portraits alone.
    const landscape=photo.width && photo.height && photo.width/photo.height>1.1;
    const nextLandscape=next?.width && next?.height && next.width/next.height>1.1;
    if (landscape && nextLandscape) {groups.push([photo,next]);i++;}
    else groups.push([photo]);
  }
  return groups;
}

function reportV2Page(body,index,date,classes='',section='') {
  const label=reportV2Date(date).toLocaleUpperCase('fr-FR');
  return `<div class="report-frame"><article class="report-sheet ${classes}" id="report-page-${index}" data-report-page="${index}" ${section?`data-report-section="${section}"`:''}>
    ${classes.includes('report-cover')?'':`<header class="report-header"><span class="page-no">${index}</span><span>QAMARA BEACHE</span></header>`}
    ${body}<footer class="report-footer"><span>QAMARA BEACHE</span><span>${reportV2Escape(label)}</span></footer><span class="report-footer-mark" aria-hidden="true"></span>
  </article></div>`;
}

function reportV2Team(team,index,model) {
  const value=model.staff[index];
  const rows=value===team.count ? team.rows : [['Effectif renseigné pour l’équipe',value]];
  return `<table aria-label="${reportV2Escape(team.name)}"><thead><tr><th colspan="2">${reportV2Escape(team.name)}</th></tr></thead><tbody>
    ${rows.map(([name,count])=>`<tr><td>${reportV2Escape(name)}</td><td>${count}</td></tr>`).join('')}
    <tr class="team-total"><td>Sous-total</td><td>${value}</td></tr></tbody></table>`;
}

function reportV2Equipment(kind,model) {
  if(kind==='grues'){
    const cranes=model.source?QAMARA_CRANES:state.cranes;
    return `<div class="report-body"><h2 class="report-title">État des grues</h2><table class="report-equipment report-cranes"><colgroup><col style="width:5%"><col style="width:25%"><col style="width:19%"><col style="width:16%"><col style="width:18%"><col style="width:17%"></colgroup><thead><tr><th>N°</th><th>Photo</th><th>Désignation</th><th>Date d’entrée</th><th>Grutier</th><th>État de marche</th></tr></thead><tbody>${cranes.map((c,i)=>`<tr><td>${i+1}</td><td class="crane-image-cell">${c.photo?`<img src="${reportV2Escape(c.photo)}" alt="Grue ${i+1} · photo fournie">`:''}</td><td>${reportV2Escape(c.designation||'Non renseigné')}</td><td>${c.entryDate?reportV2Escape(reportV2Date(c.entryDate)):'Non renseignée'}</td><td>${reportV2Escape(c.operator||'Non renseigné')}</td><td>${reportV2Escape(model.source?'Non renseigné':machineState['grues'+i]||'En marche')}</td></tr>`).join('')}</tbody></table><p class="source-note" style="margin-top:18px">Photos fournies séparément dans grue/ : Grues 2, 3 et 4. Photo Grue 1 laissée vide. Noms et dates non fournis : à renseigner ; états de démonstration.</p></div>`;
  }
  const equipment=model.source?QAMARA_EQUIPMENT_REFERENCE:state.equipment;
  const rows=equipment.map((item,i)=>{
    const status=model.source?item.status:machineState['engins'+i]||item.status;
    return `<tr><td>${i+1}</td><td class="equipment-photo-cell">${item.photo?`<img src="${reportV2Escape(item.photo)}" alt="${reportV2Escape(item.designation)}">`:''}</td><td>${reportV2Escape(item.designation||'Non renseigné')}</td><td>${item.entryDate?reportV2Escape(reportV2Date(item.entryDate)):'—'}</td><td>${reportV2Escape(item.operator||'—')}</td><td>${reportV2Escape(status)}</td></tr>`;
  }).join('');
  return `<div class="report-body"><h2 class="report-title">État des engins et du matériel roulant</h2><table class="report-equipment report-engins"><colgroup><col style="width:5%"><col style="width:20%"><col style="width:22%"><col style="width:15%"><col style="width:20%"><col style="width:18%"></colgroup><thead><tr><th>N°</th><th>Photo</th><th>Désignation</th><th>Date d’entrée</th><th>Chauffeur / opérateur</th><th>État de marche</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="source-note equipment-source">${reportV2Escape(QAMARA_EQUIPMENT_SOURCE)}</p></div>`;
}

function reportV2ProgressTable(model,start,end) {
  return `<table class="report-progress-table"><thead><tr><th class="corner"><span class="task">TÂCHE</span><span class="villa">VILLA</span></th>${reportV2Stages.map(stage=>`<th>${stage.replace(' ','<br>')}</th>`).join('')}</tr></thead><tbody>
    ${reportV2Units.slice(start,end).map((unit,offset)=>`<tr><td class="unit">${unit}</td>${model.progress[start+offset].map((value,stage)=>`<td data-progress-cell data-unit="${start+offset}" data-stage="${stage}" class="${value===null?'value-unknown':value>0?'value-positive':'value-zero'}">${value===null?'—':value+' %'}</td>`).join('')}</tr>`).join('')}
    </tbody></table>`;
}

function reportV2Document(model) {
  const photoGroups=reportV2PhotoGroups(model.photos);
  const pages=[];
  const cover=`<svg class="cover-wave" viewBox="0 0 794 805" aria-hidden="true"><path fill="#A9CE91" d="M0 0H794V741C525 806 275 790 125 764 68 756 25 748 0 741Z"/><path fill="#ffffff" fill-opacity=".3" d="M125 764C300 790 550 805 794 710V741C550 805 305 803 125 764Z"/></svg>
    <img class="cover-logo" src="../shared/equipment-assets/logo.jpg" alt="SBTH Construction">
    <div class="cover-heading"><h1>QAMARA BEACHE</h1><div class="cover-company">Spécial Bâtiment Travaux Hajji</div><div class="cover-author">Réalisé par :${model.author?'<br>'+reportV2Escape(model.author):''}</div></div>
    <img class="cover-photo" src="../shared/equipment-assets/cover.jpg" alt="Vue du projet QAMARA BEACHE">
    <div class="cover-date">Rapport journalier de chantier<span>${reportV2Escape(reportV2Date(model.date))}</span></div>`;
  pages.push(reportV2Page(cover,1,model.date,'report-cover','cover'));
  const toc=[['Effectifs du Chantier',3],['État des grues',4],['État des engins et du matériel roulant',5],
    ['Béton et armature',6],['Avancement des structures en pourcentage',7],['Photos prises du chantier',8]];
  pages.push(reportV2Page(`<div class="report-body"><h2 class="report-title">SOMMAIRE</h2><ol>${toc.map(([label,page],i)=>`<li><a href="#report-page-${page}" data-toc-page="${page}" onclick="reportV2ScrollTo(${page});return false"><span class="toc-label">${i+1}. ${label}</span><span class="toc-dots"></span><span class="toc-page">${page}</span></a></li>`).join('')}</ol></div>`,2,model.date,'report-toc','contents'));
  const staff=`<div class="report-body"><h2 class="green-banner">Effectifs du Chantier</h2><div class="report-staff-columns"><div>${reportV2Team(reportV2Teams[0],0,model)}${reportV2Team(reportV2Teams[2],2,model)}</div><div>${reportV2Team(reportV2Teams[1],1,model)}${reportV2Team(reportV2Teams[3],3,model)}</div></div><table class="report-staff-total"><tbody><tr><td>Total Effectifs du Chantier</td><td data-headcount-total>${model.staff.reduce((a,b)=>a+b,0)}</td></tr></tbody></table>${model.staff.some((v,i)=>v!==reportV2Teams[i].count)?'<p class="source-note" style="margin-top:18px">Effectifs modifiés : le détail par métier n’est pas déduit des anciens totaux.</p>':''}</div>`;
  pages.push(reportV2Page(staff,3,model.date,'','effectifs'));
  pages.push(reportV2Page(reportV2Equipment('grues',model),4,model.date,'','grues'));
  pages.push(reportV2Page(reportV2Equipment('engins',model),5,model.date,'','engins'));
  pages.push(reportV2Page(`<div class="report-body"><h2 class="report-title">Béton et armature</h2><div class="report-empty">${model.betonInactive?'Aucune opération de bétonnage ou de ferraillage déclarée pour cette journée.':'Section non renseignée.'}</div><p class="source-note" style="margin-top:22px">Le document source ne contient pas de tableau exploitable pour cette section. Champs, unités et présentation à confirmer avec SBTH.</p></div>`,6,model.date,'','beton'));
  pages.push(reportV2Page(`<div class="report-body"><h2 class="green-banner">AVANCEMENT DES TRAVAUX DE CONSTRUCTION</h2>${reportV2ProgressTable(model,0,9)}${reportV2ProgressTable(model,9,22)}<p class="source-note">Valeurs en pourcentage. « — » : non renseigné, distinct de 0 %. Aucun total global calculé.</p></div>`,7,model.date,'','avancement'));
  if (!photoGroups.length) {
    pages.push(reportV2Page('<div class="report-body"><h2 class="report-title">Photos prises du chantier</h2><div class="report-empty">Aucune photographie ajoutée pour cette journée.</div></div>',8,model.date,'report-photo-page','photos'));
  } else {
    photoGroups.forEach((group,index)=>{
      const body=`<div class="report-body">${index===0?'<h2 class="report-title">Photos prises du chantier</h2>':''}<div class="report-photos" style="--photo-count:${group.length}">${group.map(photo=>`<figure class="report-photo"><img data-report-photo src="${reportV2Escape(photo.url)}" alt="${reportV2Escape(photo.caption||'Photographie du chantier')}" loading="eager">${photo.caption?'<figcaption>'+reportV2Escape(photo.caption)+'</figcaption>':''}</figure>`).join('')}</div></div>`;
      pages.push(reportV2Page(body,8+index,model.date,'report-photo-page','photos'));
    });
  }
  return pages.join('');
}

function reportV2View() {
  const model=reportV2Model();
  const legacy=typeof state==='undefined'
    ? new URL('../desktop-browser/?report=v1#preview',reportV2Base)
    : new URL(location.href);
  legacy.searchParams.set('report','v1');
  legacy.hash='preview';
  return `<section class="report-v2">
    <div class="report-controls"><label class="field report-select"><span>Données de l’aperçu V2</span><select aria-label="Données de l’aperçu V2" onchange="reportV2SourceMode=this.value==='source';reportV2Refresh()"><option value="live" ${!model.source?'selected':''} ${typeof state==='undefined'?'disabled':''}>Données saisies dans cette démonstration</option><option value="source" ${model.source?'selected':''}>PDF fourni · 30 novembre 2026 · 8 pages</option></select></label>
      <button class="btn primary" onclick="downloadProvidedReport()">Générer le rapport PDF</button>
      <button class="btn outline" onclick="reportV2ActualSize=!reportV2ActualSize;reportV2Fit()">${reportV2ActualSize?'Ajuster à l’écran':'Ajuster / Taille A4'}</button></div>
    <div class="report-notice"><strong>Rapport V2 · Modèle du PDF QAMARA_BEACHE_Rapport_Engins_Complets.</strong><br>${model.source?'Référence fournie : 8 pages, 11 équipements et 2 photos de chantier, sans modifier vos saisies.':'Données locales : vos effectifs, les 22 unités et vos photos, avec le catalogue du PDF fourni.'} Les états des équipements proviennent d’une source historique et ne confirment pas leur état actuel.</div>
    <div class="report-notice">« Générer le rapport PDF » télécharge le PDF fourni du 30 novembre 2026, sans reprendre les modifications locales affichées dans l’aperçu.</div>
    <div class="report-progress" id="report-v2-readiness" role="status">Chargement des pages et des images…</div>
    <div class="report-document" data-report-version="2" data-report-mode="${model.source?'source':'live'}">${reportV2Document(model)}</div>
    <p class="report-version-link"><a href="${reportV2Escape(legacy.href)}">Ouvrir l’ancien aperçu V1</a> · Étude de rendu, sans génération serveur ni stockage.</p>
  </section>`;
}

function reportV2ScrollTo(page) {
  const sheet=document.getElementById('report-page-'+page);
  if (sheet) sheet.parentElement.scrollIntoView({behavior:'smooth',block:'start'});
}
function reportV2Fit() {
  const view=document.querySelector('.report-document');
  if (!view) return;
  view.style.setProperty('--report-scale',reportV2ActualSize?1:Math.min(1,view.clientWidth/794));
}
async function reportV2Hydrate() {
  const view=document.querySelector('.report-document');
  if (!view) return;
  const generation=++reportV2Hydration;
  reportV2Observer?.disconnect();
  reportV2Observer=new ResizeObserver(reportV2Fit);
  reportV2Observer.observe(view);
  reportV2Fit();
  const images=[...view.querySelectorAll('img')];
  await Promise.all(images.map(img=>img.complete?Promise.resolve():new Promise(resolve=>{
    img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});
  })));
  if (generation!==reportV2Hydration || !view.isConnected) return;
  let metadataChanged=false;
  for (const img of view.querySelectorAll('[data-report-photo]')) {
    if (img.naturalWidth && !reportV2Meta.has(img.src)) {
      reportV2Meta.set(img.src,{width:img.naturalWidth,height:img.naturalHeight});metadataChanged=true;
    }
  }
  if (metadataChanged) {reportV2Refresh();return;}
  const failed=images.filter(img=>!img.naturalWidth);
  const status=document.getElementById('report-v2-readiness');
  if (status) status.textContent=failed.length
    ? `Attention : ${failed.length} image(s) indisponible(s). Impression bloquée pour éviter un rapport incomplet.`
    : `${view.querySelectorAll('.report-sheet').length} pages A4 · ${view.querySelectorAll('[data-report-photo]').length} photos · Prêt pour l’aperçu et l’impression.`;
  view.dataset.imagesReady=failed.length?'false':'true';
}
function printReportV2() {
  const view=document.querySelector('.report-document');
  if (view?.dataset.imagesReady!=='true') {
    alert('Les images ne sont pas toutes prêtes. Attendez leur chargement ou corrigez les images indisponibles.');
    return;
  }
  window.print();
}
function downloadProvidedReport() {
  const link=document.createElement('a');
  link.href='../report-v2/downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf';
  link.download='QAMARA_BEACHE_Rapport_Engins_Complets.pdf';
  document.body.append(link);
  link.click();
  link.remove();
}
function reportV2Refresh() {
  if (typeof state!=='undefined' && typeof render==='function') render();
  else {
    document.getElementById('report-standalone').innerHTML=reportV2View();
    reportV2Hydrate();
  }
}
if (typeof preview==='function') {
  const reportPreviewV1=preview;
  preview=function() {
    return new URLSearchParams(location.search).get('report')==='v1'
      ? reportPreviewV1()
      : reportV2View();
  };
  const renderBeforeReportV2=render;
  render=function() {
    renderBeforeReportV2();
    if (state.page==='preview' && new URLSearchParams(location.search).get('report')!=='v1') reportV2Hydrate();
  };
  render();
} else if (document.getElementById('report-standalone')) reportV2Refresh();
