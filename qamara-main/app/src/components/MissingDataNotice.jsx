export default function MissingDataNotice({ children }) {
  return <aside className="notice missing-data"><strong>Données à fournir</strong><p>{children}</p></aside>;
}
