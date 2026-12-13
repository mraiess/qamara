export default function PendingPage({ isProgress }) {
  // Les liens restent utilisables sans faire croire qu'un module métier est terminé.
  return (
    <section className="card">
      <h2>Écran à développer</h2>
      <p>{isProgress
        ? 'La direction Avancement A, B, C ou une combinaison doit être choisie avant de développer cet écran.'
        : 'Ce module n’est pas encore développé. L’accueil, la saisie locale, le tableau de bord, l’historique, les photos et l’aperçu avec téléchargement du PDF fourni sont disponibles.'}</p>
      <p className="notice">Aucune donnée n’a été enregistrée ou envoyée. Les permissions et les verrouillages seront appliqués côté Laravel.</p>
      <a className="btn outline" href="#home">Retour à l’accueil</a>
    </section>
  );
}
