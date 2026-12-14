import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import StaffingEditor from '../components/StaffingEditor.jsx';
import SectionNavigation from '../components/SectionNavigation.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatReportDate } from '../features/reports/report-summary.js';
import { validateStaffDraft } from '../features/reports/staffing.js';

export default function StaffingPage({ report, draft, dirty, onChange, onSave, onReset }) {
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const form = useRef(null);

  function submit(event) {
    event.preventDefault();
    const validated = validateStaffDraft(draft);
    setErrors(validated.errors);
    if (!validated.staff) {
      setMessage('Corrigez les effectifs indiqués. Votre saisie est conservée.');
      // Attendre le rendu pour que aria-describedby pointe sur un message présent.
      requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    onSave(validated.staff);
    setMessage('Effectifs conservés dans cette session uniquement. Aucun envoi au serveur.');
  }

  return (
    <>
      <div className="row report-meta"><span className="small">{formatReportDate(report.date)}</span><StatusBadge>{report.statusLabel}</StatusBadge></div>
      <SectionNavigation activeSection="effectifs" />
      <h2>Effectifs par équipe</h2>
       <p className="notice">Ajoutez des équipes et des catégories en saisie libre. Les anciens effectifs globaux restent conservés sans inventer leur détail.</p>
      <form ref={form} noValidate onSubmit={submit}>
        <StaffingEditor draft={draft} errors={errors} onChange={(next) => {
          onChange(next);
          setMessage('');
          setErrors({});
        }} />
        <div className="stack report-actions">
          <Button variant="primary" type="submit">Conserver les effectifs dans cette session</Button>
          <Button disabled={!dirty} onClick={() => {
            if (window.confirm('Annuler les modifications non conservées des effectifs ?')) {
              onReset();
              setErrors({});
              setMessage('Modifications annulées. Les dernières valeurs de la session sont restaurées.');
            }
          }}>Annuler les modifications</Button>
          <a className="btn outline" href="#home">Retour à l’accueil</a>
          <a className="btn outline" href="#preview/session">Prévisualiser les valeurs conservées</a>
        </div>
        <p className="saving">{dirty ? 'Modifications locales non conservées' : 'Valeurs de démonstration en mémoire · aucune sauvegarde serveur'}</p>
        <p className="notice">La navigation conserve votre saisie. Recharger ou fermer la page réinitialise la démonstration.</p>
        <p role="status" className="form-feedback">{message}</p>
      </form>
    </>
  );
}
