import { createProgressDraft, resolveProgressStages, validateProgressDraft } from '../features/reports/progress.js';

/** Lecture des seuls relevés de la révision fournie, jamais des brouillons UI. */
export default function ProgressReport({ units = [], stages, observations = [] }) {
  if (!units.length) return <p>Unités et relevés d’avancement non fournis pour cette révision. Aucun pourcentage n’est déduit du tableau de bord.</p>;
  return <div className="progress-report">{units.map((unit) => {
    const configuration = resolveProgressStages(unit, stages);
    const draft = createProgressDraft(unit.id, configuration.stages, observations);
    return <details key={unit.id}><summary>{unit.label} · {configuration.stages.length} phases</summary>
      {configuration.error ? <p>{configuration.error}</p> : <dl className="progress-values">{configuration.stages.map((stage) => {
        const value = draft.values[stage.id];
        return <div key={stage.id}><dt>{stage.label}</dt><dd>{value === '' ? 'Non renseigné' : validateProgressDraft([stage], draft.values).entries ? `${value} %` : 'Valeur à vérifier'}</dd></div>;
      })}</dl>}
    </details>;
  })}</div>;
}
