import { useState } from 'react';
import Button from '../components/Button.jsx';
import { useServerAction } from '../features/shared/useServerAction.js';

export default function ServerExportsPage({ report, onExport, formats = [] }) {
  const [format, setFormat] = useState('pdf');
  const action = useServerAction();
  return <>
    <h2>Exporter un rapport</h2>
    <p className="notice">Les exports utilisent une révision enregistrée et autorisée, jamais les champs non enregistrés.
      Les modèles PDF/Excel et les liens privés seront fournis par Laravel.</p>
    <section className="card"><h3>1. Rapport et révision</h3>
      <dl className="account-summary"><dt>Date</dt><dd>{report?.date || 'Non fournie'}</dd><dt>Révision</dt><dd>{report?.version ?? 'Non fournie'}</dd></dl>
      <h3>2. Format</h3>
      <label className="field"><span>Format du document</span><select value={format} disabled={action.busy} onChange={(event) => setFormat(event.target.value)}>
        <option value="pdf">PDF</option><option value="xlsx">Excel</option>
      </select></label>
      <p>{format === 'pdf' ? 'Document imprimable du rapport.' : 'Classeur dont les feuilles, photos et formules restent à confirmer.'}</p>
      <h3>3. Génération</h3>
      <Button variant="primary" disabled={!onExport || !report?.id || report.version == null || !formats.includes(format) || action.busy}
        onClick={() => action.run(onExport, { reportId: report.id, expectedVersion: report.version, format }, 'Demande reçue par le serveur. Le fichier sera disponible après traitement.')}>{action.busy ? 'Demande en cours…' : 'Demander la génération'}</Button>
      <p className="small">Aucune génération ni progression fictive. Le téléchargement devra être autorisé à nouveau lorsque le fichier sera prêt.</p>
      <p role="status" className="form-feedback">{action.message}</p>
      <a className="btn outline" href="#preview">Retour à l’aperçu</a>
    </section>
  </>;
}
