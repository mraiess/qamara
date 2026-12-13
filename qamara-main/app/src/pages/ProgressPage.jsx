import { useState } from 'react';
import SectionNavigation from '../components/SectionNavigation.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';

export default function ProgressPage({ units = [], stages = [], observations = [] }) {
  const [unitId, setUnitId] = useState('');
  const selected = units.find(({ id }) => id === unitId);
  return <>
    <SectionNavigation activeSection="avancement" />
    <h2>Avancement des structures</h2>
    <MissingDataNotice>La composition de saisie A, B, C (A/B/C) ou une combinaison reste à choisir.
      Cette page prépare le contexte et la consultation sans sélectionner implicitement un éditeur.
      Les unités, phases et observations de ce rapport doivent être fournies ; aucune moyenne globale n’est inventée.</MissingDataNotice>
    <section className="card">
      <h3>Contexte du relevé</h3>
      <label className="field"><span>Bloc ou villa</span><select id="progress-unit" value={unitId} onChange={(event) => setUnitId(event.target.value)}>
        <option value="">{units.length ? 'Choisir une unité' : 'Unités non fournies'}</option>
        {units.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
      </select></label>
      <p className="small">{units.length} unité(s) disponible(s) pour ce rapport.</p>
      {selected ? <><h3>{selected.label}</h3><dl className="account-summary">
        {stages.map((stage) => {
          const value = observations.find((item) => item.unitId === unitId && item.stageId === stage.id)?.value;
          return <div className="progress-reading" key={stage.id}><dt>{stage.label}</dt><dd>{value == null ? 'Non renseigné' : `${value} %`}</dd></div>;
        })}
      </dl>{!stages.length && <p>Phases non fournies pour ce rapport.</p>}</> : <p className="empty">Choisissez une unité lorsque les données du chantier seront disponibles.</p>}
      <a className="btn outline" href="#dashboard">Consulter l’évolution dans le temps</a>
      <a className="btn outline report-actions" href="#home">Retour à l’accueil</a>
    </section>
  </>;
}
