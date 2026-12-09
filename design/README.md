# QAMARA design files

## Editable sources

- [Phone browser companion](figcraft/QAMARA_Phone_Browser_Preview.figcraft):
  73 native 390 × 844 frames, 677 navigation hotspots and three starting flows.
  Includes 22 Foundation-curve studies per role, plus unit selectors. Other phases
  are interactive in the browser demo, not implemented as native form/state logic.
- [Desktop V2 study](figcraft/QAMARA_Web_V2.figcraft):
  four native 1440 × 1080 Home/Avancement frames for Admin and Responsable.
  This is a copy of the Downloads study, not the newer clickable desktop dashboard.

## Imported references

- [Legacy desktop](figcraft/legacy/QAMARA_Desktop.figcraft): 21 frames, including A/B/C studies.
- [Legacy phone](figcraft/legacy/QAMARA_Screens.figcraft): 17 frames.
- [Landscape export design](figcraft/legacy/QAMARA_Export_Landscape.figcraft): two A4 pages.
- [Landscape PDF](exports/QAMARA_Export_Landscape.pdf): image-based layout reference,
  not a production export engine.
- [Desktop V2 PNGs](previews/web-v2/): four matching visual references.

These are imported snapshots; preserve them as references rather than replacing the
current native phone/browser sources. Their original Downloads copies remain intact.

PNG exports: [phone design renders](previews/phone-figcraft/).
The browser prototypes and screenshots live in [prototypes](../prototypes/README.md).
All charts use explicitly illustrative historical data.

## Regeneration

Run only if replacing the generated phone layout is intended:

```bash
python3 design/tools/build_phone_figcraft.py
```

Requires the installed `figcraft-cli`. The generator backs up an existing phone file
under `design/backups/` before regeneration. It reads the demo icon paths from shared
prototype source and reconstructs the native frames. Review it before use: manual
edits to the current native file are not automatically merged.

For fresh PNGs:

```bash
figcraft-cli export design/figcraft/QAMARA_Phone_Browser_Preview.figcraft --out design/previews/phone-figcraft --format png
```

The previous `prototypes/QAMARA_Phone_Browser_Preview.figcraft` and
`prototypes/phone-figcraft-previews/` paths are compatibility symlinks.
Source DOCX/Markdown snapshots are bundled in [docs/sources](../docs/sources/README.md).
Original legacy designs and source DOCX files in Downloads are not moved or edited.
