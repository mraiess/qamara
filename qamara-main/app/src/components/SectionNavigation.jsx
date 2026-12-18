import { useLayoutEffect, useRef } from 'react';
import { reportSections } from '../features/reports/report-summary.js';

export default function SectionNavigation({ activeSection }) {
  const strip = useRef(null);
  useLayoutEffect(() => {
    const nav = strip.current;
    const active = nav?.querySelector('[aria-current="page"]');
    if (!active) return;
    const revealActive = () => {
      const bounds = nav.getBoundingClientRect();
      const tab = active.getBoundingClientRect();
      if (tab.left < bounds.left + 4 || tab.right > bounds.right - 4) {
        nav.scrollLeft += tab.left - bounds.left - (nav.clientWidth - tab.width) / 2;
      }
    };
    revealActive();
    // Rotation/redimensionnement : conserver l'onglet visible sans scroll vertical.
    const resize = new ResizeObserver(revealActive);
    resize.observe(nav);
    return () => resize.disconnect();
  }, [activeSection]);
  return (
    <nav ref={strip} className="strip section-strip" aria-label="Sections du rapport">
      {reportSections.map(({ id, label }) => (
        <a href={id === 'photos' ? '#photos' : `#report/${id}`} key={id}
          aria-current={id === activeSection ? 'page' : undefined}
          className={id === activeSection ? 'selected' : undefined}>{label}</a>
      ))}
    </nav>
  );
}
