import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import DataState from '../components/DataState.jsx';
import MissingDataNotice from '../components/MissingDataNotice.jsx';
import { emptyExpense, filterExpenses, validateExpenseDraft } from '../features/expenses/expenses.js';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ExpensesPage({ expenses = [], status = 'ready', canEdit = false, onSave, onRetry, initialDraft, onDraftChange }) {
  const [filters, setFilters] = useState({ search: '', date: '' });
  const [draft, setDraft] = useState(initialDraft || null);
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const editorHeading = useRef(null);
  const action = useServerAction();
  const rows = filterExpenses(expenses, filters);
  function changeDraft(next) {
    setDraft(next);
    onDraftChange?.({ expense: next, dirty: Boolean(next) });
  }
  const field = (key, label, type = 'text') => <label className="field" key={key}><span>{label}</span>
    <input id={`expense-${key}`} type={type} inputMode={key === 'amount' ? 'decimal' : undefined}
      value={draft[key] ?? ''} disabled={action.busy}
      aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `expense-${key}-error` : undefined}
      onChange={(event) => { changeDraft({ ...draft, [key]: event.target.value }); setErrors({ ...errors, [key]: undefined }); }} />
    {errors[key] && <span id={`expense-${key}-error`} className="field-error">{errors[key]}</span>}
  </label>;
  function edit(value) {
    setDraft(value);
    setErrors({});
    requestAnimationFrame(() => editorHeading.current?.focus());
  }
  return <DataState status={status} onRetry={onRetry}>
    <div className="page-heading"><h2>Suivi des dépenses</h2><p>Consulter les dépenses et préparer une saisie.</p></div>
    <MissingDataNotice>Le registre, les catégories, les justificatifs, la devise et les règles de montant ne sont pas fournis.
      Les champs ci-dessous sont proposés pour préparer l’écran, pas un schéma comptable approuvé.
      Aucun total ni conversion de devise n’est calculé.</MissingDataNotice>
    <div className="filter-grid">
      <label className="field"><span>Rechercher une dépense</span><input type="search" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} /></label>
      <label className="field"><span>Date de la dépense</span><input type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} /></label>
    </div>
    <div className="page-actions"><Button onClick={() => edit({ ...emptyExpense })} disabled={action.busy}>Préparer une dépense</Button></div>
    <p role="status" className="small">{rows.length} dépense(s) affichée(s)</p>
    <section className="card">
      {rows.length ? <><div className="report-table-scroll expense-table-desktop" tabIndex={0} role="region" aria-label="Registre des dépenses"><table className="data-table expense-table">
        <caption>Dépenses fournies par le serveur · Montants affichés sans recalcul</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Libellé</th><th scope="col">Montant</th><th scope="col">Devise</th><th scope="col">Détail</th></tr></thead>
        <tbody>{rows.map((expense) => <tr key={expense.id}><td>{expense.date}</td><td>{expense.label}</td><td>{expense.amount ?? 'Non fourni'}</td><td>{expense.currency || 'Non fournie'}</td>
          <td><Button onClick={() => edit({ ...emptyExpense, ...expense })} disabled={action.busy}>Ouvrir</Button></td></tr>)}</tbody>
      </table></div>
        <ul className="expense-list" aria-label="Registre des dépenses">
          {rows.map((expense) => <li key={expense.id}>
            <strong>{expense.label || 'Libellé non fourni'}</strong><span className="small">{expense.date || 'Date non fournie'}</span>
            <dl><dt>Montant</dt><dd>{expense.amount ?? 'Non fourni'}</dd><dt>Devise</dt><dd>{expense.currency || 'Non fournie'}</dd></dl>
            <Button onClick={() => edit({ ...emptyExpense, ...expense })} disabled={action.busy}>Ouvrir</Button>
          </li>)}
        </ul></> : <div className="empty"><h3>Aucune dépense disponible</h3><p>{expenses.length ? 'Aucun résultat pour ces filtres.' : 'Aucune donnée financière n’a été fournie.'}</p></div>}
    </section>
    {draft && <form className="card" ref={form} noValidate data-expense-editor onSubmit={async (event) => {
      event.preventDefault();
      const nextErrors = validateExpenseDraft(draft);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
        return;
      }
      if (!canEdit || !onSave) return;
      if (await action.run(onSave, { ...draft }, 'Dépense confirmée par le serveur.')) onDraftChange?.({ dirty: false });
    }}>
      <h3 ref={editorHeading} tabIndex={-1}>{draft.id ? 'Détail de la dépense' : 'Nouvelle dépense · Saisie préparatoire'}</h3>
      <p className="small">Aucune saisie n’est envoyée sans service de sauvegarde et autorisation. Fermer cette fiche efface son brouillon.</p>
      <div className="filter-grid">{field('date', 'Date', 'date')}{field('label', 'Libellé')}{field('amount', 'Montant (format à confirmer)')}{field('currency', 'Devise (non présélectionnée)')}</div>
      <label className="field"><span>Observations</span><textarea rows={3} value={draft.note} disabled={action.busy} onChange={(event) => changeDraft({ ...draft, note: event.target.value })} /></label>
      <div className="page-actions"><Button variant="primary" type="submit" disabled={!canEdit || !onSave || action.busy}>{action.busy ? 'Enregistrement…' : 'Enregistrer la dépense'}</Button>
        <Button disabled={action.busy} onClick={() => {
          if (window.confirm('Fermer cette fiche sans conserver les modifications ?')) changeDraft(null);
        }}>Fermer la fiche</Button></div>
      {(!onSave || !canEdit) && <p className="notice">Enregistrement indisponible : service ou autorisation non fourni.</p>}
      <p role="status" className="form-feedback">{action.message}</p>
    </form>}
  </DataState>;
}
