# Design and source inventory

Updated 2026-12-09. Current sources and useful Downloads references are now bundled
inside this project. Downloads originals were retained. Generators and checks have
been preserved in the project, not only `/tmp/opencode`.

Frontend inventory supplement (Dev A): `qamara-main/app/` now contains the
production-target React/JSX source and tests. Its normal entry has no fixtures;
its separate fixture workshop preserves local review workflows. Login/Home
redesigns and the original SBTH logo live there, not in the preserved design files.
The imported artifact dates/counts below describe historical sources, not the
current application implementation or an unselected Avancement direction.

## Current project artifacts

| Artifact | Project path | Status |
|---|---|---|
| React frontend | `qamara-main/app/src/` | Implemented Dev A pages; Laravel integration pending |
| Frontend verification | `qamara-main/app/tests/` | 41 Node tests plus isolated Chromium workflows |
| Supplied SBTH logo | `qamara-main/app/src/assets/sbth-construction-logo.png` | Original artwork/proportions retained; whitespace trimmed, no recoloring |
| Current frontend handoff | `qamara-main/app/FRONTEND_HANDOFF.md` and `TODO_DEV_A.md` | Props/callback boundary, current progress and remaining acceptance |
| Phone browser preview | `prototypes/phone-browser/index.html` | Clickable local-state demo, phone layout |
| Desktop browser preview | `prototypes/desktop-browser/index.html` | Clickable demo, fixed minimum 1200px desktop canvas |
| Shared browser behavior | `prototypes/shared/app.js` and `app.css` | One demo source for forms/state/styles; no real backend |
| Shared history charts | `prototypes/shared/dashboard.js` and `dashboard.css` | 22 units × 5 selectable phases, explicitly synthetic earlier dates |
| Native phone companion | `design/figcraft/QAMARA_Phone_Browser_Preview.figcraft` | 73 editable 390×844 frames, 677 hotspots, 3 flows |
| Desktop V2 study | `design/figcraft/QAMARA_Web_V2.figcraft` | Copy of 4 Home/Avancement studies, 1440×1080; not the interactive dashboard |
| Phone native renders | `design/previews/phone-figcraft/` | Generated PNGs; not editable source |
| Phone native generator | `design/tools/build_phone_figcraft.py` | Preserved source; backs up before regeneration, does not merge manual edits |
| Browser checks | `prototypes/checks/` | Isolated headless demo smoke checks |
| Source DOCX/Markdown | `docs/sources/` | Original documents and recap/brief snapshots; later decisions override older scope |
| Legacy native designs | `design/figcraft/legacy/` | Copied desktop, phone and landscape reference designs |
| Landscape PDF | `design/exports/QAMARA_Export_Landscape.pdf` | Copied raster reference |
| Desktop V2 renders | `design/previews/web-v2/` | Four copied PNG references |
| Import manifest | `docs/sources/import-manifest.json` | Original/copy hashes; omissions and recap link relocation recorded |
| Word-style report V2 | `prototypes/report-v2/` | Versioned HTML/A4 renderer, local reference assets, 39-page example PDF; V1 retained |

Native phone dashboard additions cover Foundation curves for every unit in both
role flows. Other phases are selectable in the browser, not native form logic.
The former `prototypes/` native file/render-directory paths are compatibility
symlinks to the `design/` locations.

## Source files

The following paths record provenance. The QAMARA DOCX/Markdown files are copied into
`docs/sources/`, native legacy designs into `design/figcraft/legacy/`, and the PDF
into `design/exports/`. Downloads paths are no longer required to open these copies.
The official Excel workbook was supplied 2026-12-18. Original preserved privately, ignored by Git; see D25 and [media/export](09-media-and-export.md) for structural inventory and O18 mapping blocker.

| Artifact | Local path | Status |
|---|---|---|
| Original design/presets brief | `/home/is4ko/Downloads/QAMARA_design_et_presets.md` | Historical; later user changes override conflicting sections |
| V1.1 cahier | `/home/is4ko/Downloads/Cahier_des_charges_QAMARA_BEACHE_V1.1.docx` | Original unchanged; later SuperAdmin/Excel/dashboard requests are recorded in the decision register |
| User stories | `/home/is4ko/Downloads/User_Stories_QAMARA_BEACHE.docx` | Original 54-story backlog, unchanged; not the full updated scope |
| Discussion summary | `/home/is4ko/Downloads/QAMARA_resume_des_idees.md` | Updated recap; decision register remains authoritative for status |
| Desktop design | `/home/is4ko/Downloads/qamara-screens/QAMARA_Desktop.figcraft` | 21 screens; last three are unselected alternatives |
| Phone design | `/home/is4ko/Downloads/qamara-screens/QAMARA_Screens.figcraft` | 17 screens; legacy progress composition still present |
| Landscape export alternative | `/home/is4ko/Downloads/qamara-screens/QAMARA_Export_Landscape.figcraft` | 2 A4 landscape pages; unselected |
| Landscape PDF preview | `/home/is4ko/Downloads/qamara-screens/QAMARA_Export_Landscape.pdf` | Raster mockup, not production export |

SHA-256 at documentation time:

```text
b02d90640ca09984545482e966dbf189ee5321592bf3c0c2e88fe5e8b8ba32c0  QAMARA_Desktop.figcraft
294bb161f2fc93af8f560b5b8bbcf951db4f0ee42730425bc390d4e01202610a  QAMARA_Screens.figcraft
495f723a9a696e100f959beea841374aebcda8494e4b5619da430d418ebfda65  QAMARA_Export_Landscape.figcraft
```

## Desktop screens

```text
01_Login_Desktop
02_Home_Admin_Desktop
03_Home_Responsable_Desktop
04_Rapport_Effectifs_Admin_Desktop
05_Rapport_Effectifs_Responsable_ReadOnly_Desktop
06_Rapport_Etat_Materiel_Admin_Desktop
07_Rapport_Etat_Materiel_Responsable_ReadOnly_Desktop
08_Rapport_Avancement_Admin_Desktop
09_Rapport_Avancement_Responsable_ReadOnly_Desktop
10_Rapport_Beton_Armature_Placeholder_Desktop
12_Rapport_Photos_Admin_Desktop
13_Rapport_Photos_Responsable_ReadOnly_Desktop
14_Historique_Admin_Desktop
15_Historique_Responsable_Desktop
16_Export_Desktop
17_Comptes_Admin_Desktop
18_Administration_SuperAdmin_Desktop
19_Rapport_Avancement_Print_A4
20_Avancement_Option_A_Cartes
21_Avancement_Option_B_Liste_Detail
22_Avancement_Option_C_Par_Etape
```

Screens are 1440×900 except legacy progress screens 08/09 (1440×1800) and portrait
print screen 19 (794×1123). IDs/names have historical numbering gaps; a missing 11
does not imply a missing feature.

## Phone screens (390×844 reference)

```text
01_Login
02_Home_Admin
02_Home_Responsable_ReadOnly
03_Rapport_Effectifs_Admin
04_Rapport_Effectifs_Responsable_ReadOnly
05_Rapport_Etat_Materiel
05_Rapport_Etat_Materiel_Responsable_ReadOnly
06_Rapport_Avancement
06_Rapport_Avancement_Responsable_ReadOnly
07_Rapport_Beton_Armature_Placeholder
09_Rapport_Photos_Admin
10_Rapport_Photos_Responsable_ReadOnly
11_Historique
11_Historique_Responsable_ReadOnly
12_Export
13_Comptes_Admin
14_Administration_SuperAdmin
```

## FigCraft inspection/editing lessons

`.figcraft` is a ZIP with `document.json` and `thumbnail.png`.
Saved node types are lowercase (`text`, `frame`, etc.); text is `characters`;
font size is `style.font_size`; alignment is `align_h`; clipping is `clip`.
Children IDs can be numeric while the node map's JSON keys are strings.
Transforms contain local x/y at positions 4/5. Root frame positions tile the canvas;
audit descendants relative to each root, not against global page coordinates.

Some CLI input properties differed from saved fields; verify actual rendered output.
Empty or detached nodes can remain in a document: traverse page children for visual QA.
Preserve IDs/relationships/assets when merging; update `next_id`.
Back up before edits, validate ZIP and references, export PNG, then inspect pixels.

Prior fixes addressed clipped security/equipment rows, account actions, header buttons,
phone chevrons, small table fonts and misleading legends.
These checks did not turn mockups into working application components.
