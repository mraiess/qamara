import { reportSections } from '../features/reports/report-summary.js';

export default function SectionNavigation({ activeSection }) {
  return (
    <nav className="strip" aria-label="Sections du rapport">
      {reportSections.map(({ id, label }) => (
        <a href={id === 'photos' ? '#photos' : `#report/${id}`} key={id}
          aria-current={id === activeSection ? 'page' : undefined}
          className={id === activeSection ? 'selected' : undefined}>{label}</a>
      ))}
    </nav>
  );
}
