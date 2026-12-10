# QAMARA browser and FigCraft prototypes

Throwaway design previews, not the production React/Laravel application.
All data is illustrative. Nothing here authenticates users or enforces server security.

## Open in a browser

From the project root, serve only the prototype folder:

```bash
python3 -m http.server 8766 --bind 127.0.0.1 --directory prototypes
```

- Desktop: <http://localhost:8766/desktop-browser/>
- Phone: <http://localhost:8766/phone-browser/>

For a real phone on trusted Wi-Fi, deliberately bind to `0.0.0.0` instead and
replace `localhost` with the computer's LAN IP. This is a local demo server, not a
production deployment; do not serve private files or expose it to the Internet.
The desktop page always uses a sidebar and a minimum 1200px-wide canvas, even in a
narrow browser window (scroll horizontally or enlarge the window). It deliberately
does not switch to the phone layout. The phone page uses bottom
navigation and shows a phone-width frame on desktop. Both can be opened as local
HTML files with their sibling assets, but use the server for consistent linking.

## Shared source

The desktop folder is now also a self-contained copyable website. Its CSS/JS are
beside `desktop-browser/index.html`; all images and the PDF download stay within
that directory. See [desktop deployment notes](desktop-browser/README.md).
After changing shared sources, refresh its local copies:

```bash
python3 prototypes/checks/sync_desktop_bundle.py
```

The phone entry loads `shared/app.css` and `shared/app.js`; desktop loads local
generated copies of the same files for the existing demo
forms, data and state. Desktop-only composition stays in `desktop-browser/desktop.js`
and `desktop.css`. Charts load `shared/dashboard.js` and `dashboard.css`.
Edit shared behavior once; each browser tab still owns independent in-memory state.

## Native phone design

[QAMARA_Phone_Browser_Preview.figcraft](../design/figcraft/QAMARA_Phone_Browser_Preview.figcraft)
contains 73 editable 390 × 844 frames,
scrolling content viewports and navigation hotspots. Start the Admin, Responsable,
or administration flow in FigCraft's prototype presenter.

The file is a native layer-based reconstruction of the browser preview, not a set
of flattened screenshots. It is a visual/navigation companion, not an embedded web
application. Forms, file selection, searching and in-memory values work in the
browser demo; they are illustrative layers in FigCraft.

## Generated report preview V2

[Word-style report V2](report-v2/README.md) is now the default browser report preview:
real A4 pages with the supplied logo/cover imagery, SBTH colors, dynamic staffing
and progress tables, linked contents and page/date footers. Both form layouts use
the same print renderer; the former preview remains available with `?report=v1`.

The current reference mode follows the subsequently supplied eight-page PDF,
including completed equipment names/operators, eight equipment photos and two
site photos. It does not replace local uploaded photos or edit form data.
“Générer le rapport PDF” directly downloads the supplied PDF, unchanged,
from a local relative URL. It is a fixed reference file, not an export of local
edits. The older 39-page Word
example is preserved; production Laravel PDF/Excel jobs remain unimplemented.

## Progress-over-time dashboard

- Phone: <http://localhost:8766/phone-browser/#dashboard>
- Desktop: <http://localhost:8766/desktop-browser/#dashboard>
- Open “Évolution des bâtiments” from Home or Plus; desktop also has a sidebar entry.
- The browser dashboard supports 22 units and all five phases, tappable/focusable
  observations and a readable values table. Gaps mean unknown, never zero.
- Earlier dates are explicitly synthetic, not reconstructed daily reports.
  Only the last point uses the current local demonstration value. This is not
  an approved cumulative-progress formula and no global average is calculated.
- Both browser versions share `shared/dashboard.js` and `shared/dashboard.css`.
- FigCraft adds Foundation-curve studies for all 22 units in both role flows,
  with linked unit selectors and readable history tables. Other phases can be
  explored in the browser; FigCraft does not implement form/state logic.

## Demo boundaries

- Navigation, local form changes, the unit selector and role switching are simulated.
- Changes live in browser memory and reset on reload. The two browser previews have
  independent state. History uses illustrative dates with the same sample dataset.
- Imported browser photos stay local; there is no server upload or permanent storage.
- SuperAdmin impersonation is a visible simulation, not real account access.
- PDF V2 is a paginated browser-print reconstruction of the supplied Word model,
  with a generated source-example PDF, not a production server export pipeline.
  XLSX generation is not implemented; the control explicitly says it is coming later.
- PDF and Excel remain required for the actual V1. CSV and Word are deferred.
- Avancement list/detail is a design study, not a final selection of A/B/C.

## Checks

With the server running on port 8766:

```bash
python3 prototypes/checks/check_qamara_phone.py
python3 prototypes/checks/check_qamara_desktop.py
python3 prototypes/checks/check_workspace.py
python3 prototypes/checks/check_report_v2.py
```

The browser checks require installed Chromium and ChromeDriver. They launch isolated headless
sessions and write screenshots beside the browser demos. They cover demo navigation,
local writes, read-only controls, unit/phase selection, missing chart data and the
fixed desktop versus phone layout. They are not production security/export tests.
The workspace check uses only Python's standard library; it checks Markdown links,
shared asset paths, the compatibility symlink, native frame/link counts and Python syntax.

See [design instructions](../design/README.md) for native regeneration and PNG exports.
Native renders are under `design/previews/phone-figcraft/`; the old directory/file
paths under `prototypes/` remain as compatibility symlinks.
Original design files under `Downloads/qamara-screens/` are unchanged.
