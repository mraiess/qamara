// Shared throwaway graph view for both browser prototypes. Not real daily history.
titles.dashboard = 'Tableau de bord';
state.chartStage = 0;
function chartRows() {
  // Seven illustrative dates. Missing observations are gaps, never implicit zeros.
  const base = state.chartStage === 0 ? foundation[state.unit] : 0;
  const fractions = [0, .15, null, .5, .65, .85, 1];
  return fractions.map((factor, i) => {
    const date = new Date(state.date + 'T12:00:00');
    date.setDate(date.getDate() - 6 + i);
    return {
      date: date.toISOString().slice(0, 10),
      value: i === 6 ? state.progress[state.unit][state.chartStage]
        : factor === null ? null : Math.round(base * factor)
    };
  });
}
function shortChartDate(date) {
  return new Intl.DateTimeFormat('fr-FR', {day: '2-digit', month: '2-digit'})
    .format(new Date(date + 'T12:00:00'));
}
function chartSvg(rows) {
  const width = document.querySelector('.desktop-preview') ? 680 : 350;
  const left = 38, right = width-28, top = 16, bottom = 212;
  const x = i => left + i * (right-left) / 6;
  const y = value => bottom - value * (bottom-top) / 100;
  let segments = [], segment = [];
  rows.forEach((row, i) => {
    if (row.value === null) {
      if (segment.length) segments.push(segment);
      segment = [];
    } else {
      segment.push(`${x(i).toFixed(1)},${y(row.value).toFixed(1)}`);
    }
  });
  if (segment.length) segments.push(segment);
  return `<svg class="plot" viewBox="0 0 ${width} 260" role="group" aria-labelledby="plot-title plot-description">
    <title id="plot-title">Évolution de ${esc(stages[state.chartStage])} pour ${esc(units[state.unit])}</title>
    <desc id="plot-description">Historique fictif sur sept dates. Axe vertical de 0 à 100 pour cent. Une date sans valeur interrompt la courbe. Les valeurs sont disponibles dans le tableau sous le graphique.</desc>
    ${[0,25,50,75,100].map(value => `<line x1="${left}" y1="${y(value)}" x2="${right}" y2="${y(value)}" stroke="#E0E7DF"/><text x="0" y="${y(value)+4}">${value} %</text>`).join('')}
    ${rows.map((row,i) => `<text x="${x(i)}" y="237" text-anchor="middle">${i%2===0?shortChartDate(row.date):''}</text>`).join('')}
    ${segments.map(points => `<polyline fill="none" stroke="#548235" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${points.join(' ')}"/>`).join('')}
    ${rows.map((row,i) => row.value === null
      ? ''
      : `<g class="point" tabindex="0" role="button" aria-label="${fmt(row.date)} : ${row.value} pour cent" onclick="showChartPoint(${i})" onfocus="showChartPoint(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();showChartPoint(${i})}"><circle class="hit-area" cx="${x(i)}" cy="${y(row.value)}" r="14"/><circle class="point-dot" cx="${x(i)}" cy="${y(row.value)}" r="5"/><title>${fmt(row.date)} : ${row.value} %</title></g>`).join('')}
    </svg>`;
}
function showChartPoint(i) {
  const row = chartRows()[i];
  const el = document.getElementById('chart-detail');
  if (el) el.textContent = `${fmt(row.date)} : ${row.value === null ? 'non renseigné' : row.value + ' %'} · ${stages[state.chartStage]}`;
}
function dashboardPage() {
  const rows = chartRows();
  const latest = rows[6], previous = rows[5];
  const change = latest.value === null || previous.value === null ? 'Comparaison indisponible'
    : `${latest.value-previous.value > 0 ? '+' : ''}${latest.value-previous.value} point(s) depuis la date précédente`;
  return `<section class="dashboard">
    <p class="section-label">Avancement des structures au fil des rapports</p>
    <div class="notice"><strong>Historique illustratif, pas des rapports réels.</strong><br>Sept dates fictives pour tester la lecture du graphique. La dernière valeur reprend la saisie locale.</div>
    <div class="dashboard-grid">
      <section class="card chart-controls">
        <h2>Choisir une courbe</h2>
        <p class="small">Une unité et une phase à la fois.</p>
        <label class="field"><span>Bloc ou villa</span><select id="chart-unit" aria-label="Bloc ou villa du graphique" onchange="state.unit=Number(this.value);render()">${units.map((unit,i)=>`<option value="${i}" ${state.unit===i?'selected':''}>${esc(unit)}</option>`).join('')}</select></label>
        <label class="field"><span>Phase de construction</span><select id="chart-stage" aria-label="Phase du graphique" onchange="state.chartStage=Number(this.value);render()">${stages.map((stage,i)=>`<option value="${i}" ${state.chartStage===i?'selected':''}>${stage}</option>`).join('')}</select></label>
        <p class="small">Du ${fmt(rows[0].date)}<br>au ${fmt(latest.date)}</p>
        ${btn('Ouvrir les détails du bâtiment', "navigate('report','avancement')")}
        <p class="small">Pas de moyenne des cinq phases. Les valeurs manquantes restent inconnues.</p>
      </section>
      <section class="card chart-card">
        <div class="chart-heading"><h2 class="plot-title">${esc(units[state.unit])}</h2><span class="small">${stages[state.chartStage]} · Évolution en %</span></div>
        <div class="row"><div><div class="chart-current">${latest.value === null ? '—' : latest.value+' %'}</div><span class="small">${latest.value===null?'Dernière valeur non renseignée':'Dernière valeur de démonstration'}</span></div>${badge('7 dates fictives',true)}</div>
        ${chartSvg(rows)}
        <div class="legend"><span><i class="legend-line"></i>Valeurs renseignées</span><span><i class="legend-gap"></i>Interruption = non renseigné</span></div>
        <div class="chart-detail" id="chart-detail" role="status">Touchez un point pour lire sa date et sa valeur.</div>
        <p class="small chart-summary">${change}</p>
        <details><summary>Voir les valeurs du graphique</summary><table><thead><tr><th scope="col">Date</th><th scope="col">Avancement</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${fmt(row.date)}</td><td>${row.value === null?'Non renseigné':row.value+' %'}</td></tr>`).join('')}</tbody></table></details>
      </section>
    </div>
  </section>`;
}
const renderBeforeDashboard = render;
render = function () {
  renderBeforeDashboard();
  const main = document.getElementById('main');
  if (state.page === 'dashboard') {
    const impersonation = state.impersonator ? `<div class="notice">SuperAdmin agit en tant que ${state.role}<button class="link" onclick="returnToSuper()">Revenir au SuperAdmin</button></div>` : '';
    main.innerHTML = impersonation + dashboardPage();
    document.getElementById('title').textContent = 'Tableau de bord';
    // Only browsing a graph; Responsable never receives a write control.
  } else if (state.page === 'home' || state.page === 'plus') {
    const entry = document.createElement('div');
    entry.className = 'dashboard-entry';
    entry.innerHTML = btn(icon('progress')+' Évolution des bâtiments', "navigate('dashboard')")+
      '<p class="small">Courbes par bloc, villa et phase de construction.</p>';
    const stats = main.querySelector('.home-side>.two') || main.querySelector(':scope>.two');
    if (state.page === 'home' && stats) stats.after(entry);
    else main.prepend(entry);
  }
  if (document.querySelector('.phone').classList.contains('desktop-preview')) {
    const nav = document.getElementById('nav');
    const link = document.createElement('button');
    link.className = state.page === 'dashboard' ? 'active' : '';
    link.innerHTML = icon('progress')+'<span>Tableau de bord</span>';
    link.onclick = () => navigate('dashboard');
    if (state.page === 'dashboard') link.setAttribute('aria-current','page');
    nav.children[0].after(link);
  }
};
if (location.hash === '#dashboard') state.page = 'dashboard';
render();
