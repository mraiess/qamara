import { useLayoutEffect, useRef } from 'react';

export default function EquipmentCard({ label, designation, status, initialOpen = false, invalid = false, children, ...props }) {
  const details = useRef(null);
  useLayoutEffect(() => {
    if (invalid && details.current) details.current.open = true;
  }, [invalid]);
  return <details ref={details} open={initialOpen || undefined} className="card equipment-card" {...props}>
    <summary className="equipment-summary">
      <span className="equipment-summary-text"><strong>{label}</strong>{designation && designation !== label && <span>{designation}</span>}</span>
      <span className="equipment-status">{status || 'Non renseigné'}</span>
    </summary>
    <div className="equipment-fields">{children}</div>
  </details>;
}
