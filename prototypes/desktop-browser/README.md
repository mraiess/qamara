# Copyable desktop website

Copy **this entire directory**, including its image folders and `downloads/`.
`index.html`, all CSS and all JavaScript are siblings. All runtime paths are
relative and remain inside this folder, so any parent directory or hosting
subpath works. No build, npm install or backend is needed.

For a local test, run inside the copied folder:

```bash
python3 -m http.server 8766 --bind 127.0.0.1
```

Then open `http://localhost:8766/`.

“Générer le rapport PDF” downloads
`downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf`, an exact fixed copy of the
supplied PDF. It does not export edits from the demo. Reloading resets local edits.
This prototype has **no authentication**; hosting it makes bundled photos,
operator names and the PDF accessible to visitors. Use private hosting.

## Maintaining the source project

The local CSS/JS copies are generated from the project's shared sources so phone
and desktop behavior do not drift. After changing those sources, run from the
project root:

```bash
python3 prototypes/checks/sync_desktop_bundle.py
python3 prototypes/checks/sync_desktop_bundle.py --check
```

Edit desktop-only layout in `desktop.js` / `desktop.css`. Photo/PDF directories
are ignored by Git but must be included when copying this folder privately.
