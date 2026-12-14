// Tracés repris du preview pour conserver le même langage visuel sans nouvelle bibliothèque.
const paths = {
  home: 'M3 10 12 3l9 7v10H15v-6H9v6H3z',
  report: 'M6 3h9l4 4v14H5V3h1m9 0v5h4M8 12h8M8 16h6',
  photos: 'M3 6h5l2-2h4l2 2h5v15H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  history: 'M3 11a9 9 0 1 1 2 7M3 4v7h7m2-4v6l4 2',
  plus: 'M5 12h.01M12 12h.01M19 12h.01',
  arrow: 'm9 5 7 7-7 7',
  team: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m14-14a4 4 0 0 0 0 8M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-4',
  crane: 'M3 21h18M8 21V3h11M8 7h13l-5-4M19 7v7m-2 0h4',
  truck: 'M2 5h12v12H2zM14 10h5l3 4v3h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  concrete: 'm12 3 9 5-9 5-9-5 9-5m-9 5v9l9 5 9-5V8m-9 5v9',
  progress: 'M4 21V11h5v10m2 0V7h5v14m2 0V3h4v18',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12m13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  'eye-off': 'm3 3 18 18M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12m13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
};

export default function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={paths[name] || paths.report} /></svg>;
}
