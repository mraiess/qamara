export default function Button({ variant = 'outline', type = 'button', children, ...props }) {
  // type="button" évite les soumissions accidentelles dans un formulaire.
  return <button type={type} className={`btn ${variant}`} {...props}>{children}</button>;
}
