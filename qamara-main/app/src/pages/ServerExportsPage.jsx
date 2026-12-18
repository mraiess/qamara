import { useState } from 'react';
import Button from '../components/Button.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ServerExportsPage({ report, onExport, formats = [], canExport = false }) {
  const [format, setFormat] = useState('pdf');
  const action = useServerAction();
  const eligible = canExport && report?.status === 'validated' && report.locked === true && report.id && report.version != null;
  return <>
    <h2>Exporter un rapport</h2>
    <p className="notice">Les exports utilisent une révision enregistrée et autorisée, jamais les champs non enregistrés.
      Les modèles PDF/Excel et les liens privés seront fournis par Laravel.</p>
    {!canExport ? <section className="card empty"><h3>Exportation indisponible</h3><p>Votre compte ne dispose pas de cette action.</p><a className="btn outline" href="#preview">Consulter le rapport</a></section> : <section className="card export-card"><h3>Rapport et révision</h3>
      <dl className="account-summary"><dt>Date</dt><dd>{report?.date || 'Non fournie'}</dd><dt>Révision</dt><dd>{report?.version ?? 'Non fournie'}</dd><dt>Statut</dt><dd>{report?.statusLabel || 'Non fourni'}</dd></dl>
      <h3>Format</h3>
      <label className="field"><span>Format du document</span><select value={format} disabled={action.busy} onChange={(event) => setFormat(event.target.value)}>
        <option value="pdf">PDF</option><option value="xlsx">Excel</option>
      </select></label>
      <p>{format === 'pdf' ? 'Document imprimable du rapport.' : 'Classeur fondé sur le modèle Excel fourni ; la correspondance des données reste à confirmer.'}</p>
      <h3>Génération</h3>
      {!eligible && <p className="notice" role="status">Ce rapport doit être validé avant exportation.</p>}
      <Button variant="primary" disabled={!onExport || !eligible || !formats.includes(format) || action.busy}
        onClick={() => action.run(onExport, { reportId: report.id, expectedVersion: report.version, format }, 'Demande reçue par le serveur. Le fichier sera disponible après traitement.')}>{action.busy ? 'Demande en cours…' : 'Demander la génération'}</Button>
      <p className="small">Aucune génération ni progression fictive. Le téléchargement devra être autorisé à nouveau lorsque le fichier sera prêt.</p>
      <p role="status" className="form-feedback">{action.message}</p>
      <a className="btn outline" href="#preview">Retour à l’aperçu</a>
    </section>}
  </>;
}
