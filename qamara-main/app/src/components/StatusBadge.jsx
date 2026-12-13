export default function StatusBadge({ children }) {
  // Le texte porte le statut : la couleur seule ne suffit pas.
  return <span className="badge">{children}</span>;
}
