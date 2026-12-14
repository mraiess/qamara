import { useEffect, useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatReportDate } from '../features/reports/report-summary.js';
import { createProgressDraft, filterProgressUnits, resolveProgressStages, validateProgressDraft } from '../features/reports/progress.js';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ProgressPage({ units = [], stages, observations = [], report, canEdit = false, onSave, initialWorkspace, onWorkspaceChange }) {
  const [workspace, setWorkspace] = useState(() => initialWorkspace || { selectedId: '', search: '', type: 'all', showDetail: false, drafts: {} });
  const [errors, setErrors] = useState({});
  const [feedbackUnit, setFeedbackUnit] = useState('');
  const form = useRef(null);
  const detailHeading = useRef(null);
  const search = useRef(null);
  const notify = useRef(onWorkspaceChange);
  notify.current = onWorkspaceChange;
  const action = useServerAction();
  useEffect(() => { notify.current?.(workspace); }, [workspace]);
  const selected = units.find(({ id }) => id === workspace.selectedId);
  const configuration = resolveProgressStages(selected, stages);
  const phases = configuration.stages;
  const sourceDraft = createProgressDraft(selected?.id, phases, observations, report?.version);
  const savedDraft = selected && workspace.drafts[selected.id];
  const draft = savedDraft && (savedDraft.dirty || savedDraft.version === report?.version)
    ? savedDraft : sourceDraft;
  const visibleUnits = filterProgressUnits(units, workspace.search, workspace.type);
  const writable = canEdit && report?.id != null && report?.locked === false && report?.version != null;
  const schemaChanged = draft.dirty && JSON.stringify(draft.stageIds) !== JSON.stringify(phases.map(({ id }) => id));
  const blocked = ['forbidden', 'expired', 'report_locked'].includes(action.code);
  const checked = validateProgressDraft(phases, writable ? draft.values : sourceDraft.values);
  const known = checked.entries?.filter(({ percentage }) => percentage !== null).length;

  function selectUnit(id) {
    if (action.busy) return;
    setErrors({});
    setWorkspace((previous) => ({ ...previous, selectedId: id, showDetail: true }));
    requestAnimationFrame(() => {
      detailHeading.current?.closest('.progress-detail-panel')?.scrollIntoView({ block: 'start' });
      detailHeading.current?.focus({ preventScroll: true });
    });
  }
  function edit(stageId, value) {
    setErrors((previous) => ({ ...previous, [stageId]: undefined }));
    setWorkspace((previous) => ({
      ...previous,
      drafts: { ...previous.drafts, [selected.id]: { ...draft, values: { ...draft.values, [stageId]: value }, dirty: true } },
    }));
  }
  return <>
    <SectionNavigation activeSection="avancement" />
    <div className="page-heading"><h2>Avancement des structures</h2>
      <p>Une unité à la fois. Blocs jusqu’à R+3, villas jusqu’à R+1 ; phases adaptées à chaque unité.</p></div>
    {report && <div className="row report-meta"><span>{formatReportDate(report.date)}</span><StatusBadge>{report.statusLabel || 'Statut non fourni'}</StatusBadge></div>}
    {!units.length && <MissingDataNotice>Les bâtiments autorisés et leurs relevés ne sont pas encore fournis.
      Aucun pourcentage n’est inventé. Le catalogue de phases est configurable.</MissingDataNotice>}
    <div className="progress-workspace" data-detail={workspace.showDetail}>
      <section className="card progress-unit-panel" aria-label="Liste des bâtiments">
        <h3>Blocs et villas</h3>
        <label className="field"><span>Rechercher une unité</span><input ref={search} id="progress-search" type="search" value={workspace.search} disabled={action.busy}
          onChange={(event) => setWorkspace((previous) => ({ ...previous, search: event.target.value }))} /></label>
        <label className="field"><span>Type de bâtiment</span><select id="progress-type" value={workspace.type} disabled={action.busy}
          onChange={(event) => setWorkspace((previous) => ({ ...previous, type: event.target.value }))}>
          <option value="all">Tous les bâtiments</option><option value="bloc">Blocs</option><option value="villa">Villas</option>
        </select></label>
        <p role="status" className="small">{visibleUnits.length} résultat(s) sur {units.length} unité(s)</p>
        <ul className="progress-unit-list">
          {visibleUnits.map((unit) => <li key={unit.id}>
            <button type="button" className="progress-unit-button" disabled={action.busy} aria-current={selected?.id === unit.id ? 'true' : undefined} onClick={() => selectUnit(unit.id)}>
              <strong>{unit.label}</strong><span>{unit.type === 'bloc' ? 'Bloc' : unit.type === 'villa' ? 'Villa' : 'Type non fourni'}
                {workspace.drafts[unit.id]?.dirty ? ' · Modifié' : ''}</span>
            </button>
          </li>)}
        </ul>
        {!visibleUnits.length && <p className="empty">{units.length ? 'Aucune unité ne correspond aux filtres.' : 'Aucun bâtiment disponible.'}</p>}
      </section>
      <section className="card progress-detail-panel" aria-label="Détail de l’avancement">
        <Button variant="outline progress-back" disabled={action.busy} onClick={() => {
          setWorkspace((previous) => ({ ...previous, showDetail: false }));
          requestAnimationFrame(() => {
            search.current?.closest('.progress-unit-panel')?.scrollIntoView({ block: 'start' });
            search.current?.focus({ preventScroll: true });
          });
        }}>‹ Revenir à la liste</Button>
        <h3 ref={detailHeading} tabIndex={-1}>{selected?.label || 'Sélectionnez un bâtiment'}</h3>
        {!selected ? <div className="empty"><p>Choisissez un bloc ou une villa dans la liste pour consulter ses phases.</p><p>Aucune moyenne globale n’est calculée.</p></div>
          : configuration.error || !phases.length ? <p className="notice" role="alert">{configuration.error || 'Aucune phase configurée pour cette unité.'}</p>
            : <>
              <p className="small">{phases.length} phases · {known == null ? 'Valeurs à vérifier' : `${known} renseignée(s)`}. Vide = inconnu, 0 % = relevé explicite.</p>
              {!writable && <p className="notice">{report?.locked ? 'Rapport verrouillé · Lecture seule.' : 'Lecture seule · Autorisation, version ou état de verrouillage non fourni.'}</p>}
              {writable && savedDraft?.dirty && savedDraft.version !== report?.version && <p role="alert" className="notice">La version du rapport a changé depuis le début de cette saisie. Les modifications et leur version d’origine sont conservées ; aucune fusion automatique.</p>}
              {writable ? <form ref={form} data-progress-form noValidate onSubmit={async (event) => {
                event.preventDefault();
                const result = validateProgressDraft(phases, draft.values);
                setErrors(result.errors);
                if (Object.keys(result.errors).length) {
                  requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
                  return;
                }
                if (blocked || schemaChanged || !onSave || !draft.dirty || action.busy) return;
                const unitId = selected.id;
                setFeedbackUnit(unitId);
                const captured = { ...draft, dirty: false };
                if (await action.run(onSave, { reportId: report.id, unitId, expectedVersion: draft.version, entries: result.entries }, `Avancement de ${selected.label} confirmé par le serveur.`)) {
                  setWorkspace((previous) => ({ ...previous, drafts: { ...previous.drafts, [unitId]: captured } }));
                }
              }}>
                {schemaChanged && <p className="notice" role="alert">La liste des phases a changé. Le brouillon d’origine est conservé ; annulez-le explicitement pour reprendre la nouvelle configuration.</p>}
                <fieldset className="plain-fieldset" disabled={action.busy || blocked || schemaChanged}><legend className="sr-only">Phases de {selected.label}</legend>
                  <div className="progress-phase-list">{phases.map((phase) => <div className="progress-phase-row" key={phase.id}>
                    <label className="field" htmlFor={`progress-${phase.id}`}><span>{phase.label}</span>
                      <span className="progress-input"><input id={`progress-${phase.id}`} name={phase.id} type="text" inputMode="decimal" autoComplete="off"
                        value={draft.values[phase.id] ?? ''} placeholder="Non renseigné" aria-label={`${phase.label} · ${selected.label} (%)`}
                        aria-invalid={Boolean(errors[phase.id])} aria-describedby={errors[phase.id] ? `progress-${phase.id}-error` : undefined}
                        onChange={(event) => edit(phase.id, event.target.value)} /><span aria-hidden="true">%</span></span>
                      {errors[phase.id] && <span className="field-error" id={`progress-${phase.id}-error`}>{errors[phase.id]}</span>}
                    </label>
                  </div>)}</div>
                  <div className="page-actions"><Button variant="primary" type="submit" disabled={!onSave || !draft.dirty}>{action.busy ? 'Enregistrement…' : 'Enregistrer cette unité'}</Button></div>
                </fieldset>
                <div className="page-actions"><Button disabled={!draft.dirty || action.busy} onClick={() => {
                      if (window.confirm(`Annuler les modifications non enregistrées de ${selected.label} ?`)) {
                        setErrors({});
                        setWorkspace((previous) => ({ ...previous, drafts: { ...previous.drafts, [selected.id]: createProgressDraft(selected.id, phases, observations, report?.version) } }));
                      }
                    }}>Annuler les modifications</Button></div>
                {!onSave && <p className="notice">Serveur non raccordé : la saisie reste un brouillon, sans sauvegarde.</p>}
                <p className="small">{draft.dirty ? 'Modifications non enregistrées' : 'Aucune modification en attente pour cette unité.'}</p>
              </form> : <dl className="progress-values">{phases.map((phase) => {
                const value = sourceDraft.values[phase.id];
                return <div key={phase.id}><dt>{phase.label}</dt><dd>{value === '' ? 'Non renseigné' : validateProgressDraft([phase], { [phase.id]: value }).entries ? `${value} %` : 'Valeur à vérifier'}</dd></div>;
              })}</dl>}
              {action.message && (blocked || feedbackUnit === selected.id) && (!action.success || !draft.dirty)
                && <p role={action.success ? 'status' : 'alert'} className="form-feedback">{action.message}</p>}
              {action.code === 'expired' && <a className="btn outline" href="#login">Se reconnecter</a>}
            </>}
      </section>
    </div>
    <div className="page-actions"><a className="btn outline" href="#dashboard">Consulter l’évolution dans le temps</a><a className="btn outline" href="#home">Retour à l’accueil</a></div>
  </>;
}
