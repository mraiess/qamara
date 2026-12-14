export default function CountField({ id, label, value, error, onChange, disabled = false }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      {/* Un texte avec clavier numérique préserve la saisie vide et permet
          d'expliquer les erreurs, au lieu de laisser type=number effacer la valeur. */}
      <input id={id} name={id} type="text" inputMode="numeric" autoComplete="off"
        value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined} />
      {error && <span className="field-error" id={`${id}-error`}>{error}</span>}
    </label>
  );
}
