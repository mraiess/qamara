import ProvidedReportPanel from '../components/ProvidedReportPanel.jsx';
import Button from '../components/Button.jsx';

export default function ExportsPage() {
  return (
    <div className="report-preview-page">
      <ProvidedReportPanel />
      <section className="card">
        <h2>Export Excel · À venir</h2>
        <p>La structure du classeur doit être confirmée avec SBTH. Aucun fichier CSV ou Word n’est proposé à la place d’un vrai export Excel.</p>
        <Button disabled>Excel indisponible pour le moment</Button>
      </section>
      <a className="btn outline" href="#preview">Voir l’aperçu du rapport</a>
    </div>
  );
}
