// Layout-only enhancement. State and controls are the same in-memory prototype.
function desktopLayout() {
  // This URL is explicitly the desktop preview, not the responsive phone demo.
  const main = document.getElementById('main');
  const children = [...main.children];
  const make = (className) => {
    const el = document.createElement('div');
    el.className = className;
    return el;
  };
  if (state.page === 'home') {
    const hero = children.find(el => el.classList.contains('hero'));
    const stats = children.find(el => el.classList.contains('two'));
    const rows = children.filter(el => el.classList.contains('row'));
    if (!hero || rows.length < 2) return;
    const checklist = rows[0].nextElementSibling;
    const recent = rows[1].nextElementSibling;
    const addPhotos = children.find(el => el.classList.contains('btn'));
    const grid = make('home-grid'), left = make('home-primary'), right = make('home-side');
    left.append(hero, rows[0], checklist);
    if (addPhotos) left.append(addPhotos);
    right.append(stats, rows[1], recent);
    grid.append(left, right);
    main.append(grid);
  } else if (state.page === 'report' && state.section === 'avancement') {
    const chooser = children.find(el => el.classList.contains('field'));
    const card = children.find(el => el.classList.contains('card'));
    const help = children.find(el => el.classList.contains('notice') && !el.textContent.includes('Lecture seule') && !el.textContent.includes('SuperAdmin'));
    const heading = chooser?.nextElementSibling;
    const next = children.find(el => el.classList.contains('two'));
    const actions = children.find(el => el.classList.contains('stack'));
    const saved = children.find(el => el.classList.contains('saving'));
    if (!chooser || !card) return;
    const grid = make('report-grid'), context = make('report-context'), content = make('report-content');
    context.append(chooser);
    if (help) context.append(help);
    if (next) context.append(next);
    content.append(heading, card);
    if (actions) content.append(actions);
    if (saved) content.append(saved);
    grid.append(context, content);
    main.append(grid);
  } else if (state.page === 'report' && ['grues', 'engins'].includes(state.section)) {
    const grid = make('equipment-grid');
    const cards = children.filter(el => el.classList.contains('card'));
    if (cards.length) {
      cards[0].before(grid);
      grid.append(...cards);
    }
  }
}
const mobileRender = render;
render = function () {
  mobileRender();
  desktopLayout();
};
desktopLayout();
