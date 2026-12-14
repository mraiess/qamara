import Button from './Button.jsx';
import CountField from './CountField.jsx';
import { validateStaffDraft, staffingTotal } from '../features/reports/staffing.js';

/** Un seul éditeur pour le site et l'atelier. Les identifiants locaux servent au
 * brouillon ; Laravel doit valider/attribuer les identités lors de l'intégration.
 */
export default function StaffingEditor({ draft, errors = {}, onChange, disabled = false }) {
  const change = (next) => { if (!disabled) onChange(next); };
  const teamTotal = (team) => {
    const checked = validateStaffDraft([team]);
    return checked.staff ? staffingTotal(checked.staff) : null;
  };
  const checked = validateStaffDraft(draft);
  const total = checked.staff ? staffingTotal(checked.staff) : null;
  const nameField = (row, kind, update) => <label className="field" htmlFor={`staff-${row.id}-label`}>
    <span>{kind}</span><input id={`staff-${row.id}-label`} value={row.label || ''} required disabled={disabled}
      aria-invalid={errors[`${row.id}-label`] ? 'true' : undefined}
      aria-describedby={errors[`${row.id}-label`] ? `staff-${row.id}-label-error` : undefined}
      onChange={(event) => update(event.target.value)} />
    {errors[`${row.id}-label`] && <span className="field-error" id={`staff-${row.id}-label-error`}>{errors[`${row.id}-label`]}</span>}
  </label>;
  return <div className="staffing-editor">
    {draft.map((team, index) => {
      const updateTeam = (patch) => change(draft.map((row) => row.id === team.id ? { ...row, ...patch } : row));
      const detailed = Array.isArray(team.categories);
      return <section className="card staff-team" key={team.id} data-staff-team={team.id} aria-label={team.label || `Équipe ${index + 1}`}>
        <h3>Équipe {index + 1}</h3>
        {detailed ? <>
          {nameField(team, 'Nom de l’équipe', (label) => updateTeam({ label }))}
          {team.categories.map((category) => {
            const updateCategory = (patch) => updateTeam({ categories: team.categories.map((row) => row.id === category.id ? { ...row, ...patch } : row) });
            return <div className="staff-category" key={category.id} data-staff-category={category.id}>
              {nameField(category, 'Nom de la catégorie', (label) => updateCategory({ label }))}
              <CountField id={`staff-${category.id}`} label="Nombre" value={category.value} error={errors[category.id]}
                onChange={(value) => updateCategory({ value })} disabled={disabled} />
            </div>;
          })}
          <Button disabled={disabled} onClick={() => updateTeam({ categories: [...team.categories, { id: `category-${crypto.randomUUID()}`, label: '', value: '' }] })}>Ajouter une catégorie</Button>
          {errors[team.id] && <p className="field-error" role="alert">{errors[team.id]}</p>}
        </> : <>
          <CountField id={`staff-${team.id}`} label={team.label} value={team.value} error={errors[team.id]}
            disabled={disabled} onChange={(value) => updateTeam({ value })} />
          <p className="small">Effectif global fourni sans détail par catégorie.</p>
          <Button disabled={disabled} onClick={() => {
            if (!disabled && window.confirm('Remplacer cet effectif global par un détail en catégories ? Le total sera recalculé à partir de votre saisie. Annuler les modifications permet de restaurer l’effectif précédent.')) {
              updateTeam({ categories: [{ id: `category-${crypto.randomUUID()}`, label: '', value: '' }] });
            }
          }}>Détailler par catégories</Button>
        </>}
        <div className="row staff-team-total"><strong>Total équipe</strong><output aria-label={`Total équipe ${index + 1}`}>{teamTotal(team) ?? 'Non renseigné'}</output></div>
      </section>;
    })}
    <Button disabled={disabled} onClick={() => change([...draft, { id: `team-${crypto.randomUUID()}`, label: '', categories: [{ id: `category-${crypto.randomUUID()}`, label: '', value: '' }] }])}>Ajouter une équipe</Button>
    <div className="card row staff-site-total"><strong>Total du chantier</strong><output className="staff-total" aria-label="Total des effectifs">{total ?? 'Non renseigné'}</output></div>
    {errors.total && <p className="field-error" role="alert">{errors.total}</p>}
  </div>;
}
