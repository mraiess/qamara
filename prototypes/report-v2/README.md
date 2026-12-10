# Report preview V2 — SBTH Word reference

## Current model — supplied PDF (10 December 2026)

The latest preview now follows `QAMARA_BEACHE_Rapport_Engins_Complets.pdf`:
eight reference pages, completed equipment labels/operators, eight equipment
photos, cropped crane photos 2–4 and two site photos. Crane 1 and equipment
photo cells 6–8 stay empty. The historical equipment provenance note is retained.

- [Current preview](http://localhost:8766/report-v2/).
- [New generated example](QAMARA_Rapport_Modele_Engins_Complets.pdf).
- Asset provenance and private regeneration:
  [equipment assets](../shared/equipment-assets.README.md).

Update: “Générer le rapport PDF” now downloads an exact local copy of the
user-supplied PDF from `downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf`,
on both website layouts, the exports screen and the standalone preview.
This fixed download does not incorporate edits made in the live preview.
The downloaded file retains the original size (approximately 14 MB); it is not
the smaller reconstructed example. The downloads directory is ignored by Git.
Copy the supplied PDF there when transferring the website privately.

The standalone
reference has eight pages; browser live mode uses current form values and uploaded
site photos, so its page count may grow. The selector explicitly distinguishes the
supplied PDF example from live entries. Equipment edits feed live output.

The new compact example is approximately 1 MB. Its text/tables remain searchable;
images are optimized local derivatives, not full-page screenshots. This is still
browser printing, not a Laravel download service or a guaranteed pixel-identical
rendering. The original supplied PDF and previous generated PDFs are preserved.

The following notes describe the earlier Word-derived study; its 39-page example
is retained as a previous artifact, not the current default reference.

Versioned print-template study based on
`docs/sources/Rapport_Journalier QAMARA.docx`. The source DOCX is unchanged.

## Open

Serve `prototypes/` on port 8766 as described in the main prototype guide.

- [Full source example](http://localhost:8766/report-v2/): 30 November 2026, 41 source photos.
- [Desktop with current demo values](http://localhost:8766/desktop-browser/?report=v2#preview).
- [Phone with current demo values](http://localhost:8766/phone-browser/?report=v2#preview).
- [Previous preview V1](http://localhost:8766/desktop-browser/?report=v1#preview).
- [Printable example PDF](QAMARA_Rapport_V2_Exemple_2026-11-30.pdf).

V2 is the default report preview in both browser demos. Its selector switches
between local entered data and the explicit source example without overwriting
the form state. The standalone page uses the source example only.

## What is reproduced

- A4 portrait pages, light-green curved cover background, supplied SBTH logo,
  serif cover typography and oval project image.
- Green page bands, page numbers and site/date footers.
- Two-column staffing layout, yellow designation cells, navy team headings and
  cyan total, with the source's 26 + 16 + 7 + 7 = 56 example.
- All 22 units × five progress phases as real text/table cells, repeated headers,
  navy labels, white zeros and cyan positive values.
- Source photographs fitted without stretching; landscape pairs and individual
  portraits, with image readiness checked before printing.
- A generated six-section contents page linked to the actual page positions.

This is a reconstruction from the DOCX's XML, dimensions and embedded images,
not a pixel-exact Microsoft Word rendering. The installed DOCX-to-PDF converter
could not render the source document, so a full source-page visual diff was not
available. Unavailable Word fonts use serif/system fallbacks. The logo retains
the low resolution of the supplied asset.

The Word source embeds its staffing and progress tables as EMF graphics.
V2 rebuilds them in HTML so changed values remain selectable and correct.
If a demo team total changes, the old métier distribution is not invented or
silently scaled: that team shows its entered total until real métier entries exist.

## Scope and differences

Keep the approved six sections, no Croquis, and distinct Grues/Engins tables.
The source document does not supply complete equipment or Béton/armature forms;
V2 marks those fields/sections as unprovided instead of inventing source data.
Photo count and page count vary with content. The source-example V2 has 39 pages;
the zero-photo current-data example has eight. The original 38-page length is
not a fixed requirement.

PDF here means browser print / “Save as PDF” and the included generated example.
It is not Laravel export generation, permanent storage, account authorization,
signature or an approved final production template. Excel generation is unchanged
and still not implemented.

## Files and checks

- `report-v2.js` / `.css`: the shared versioned report renderer and print styles.
- `reference-data.js` and `assets/`: generated local reference image derivatives.
- `tools/extract_reference_assets.py`: reads only the source DOCX and creates
  optimized copies; requires Pillow already installed on this workstation.
- `previews/`: browser captures and raster checks of the printed sample pages.

```bash
python3 prototypes/report-v2/tools/extract_reference_assets.py
python3 prototypes/checks/check_report_v2.py
```

The report check requires the running prototype server, Chromium, ChromeDriver,
`pdfinfo` and `pdftotext`. It checks all 110 percentage cells, 41 reference photos,
live-value propagation, nulls, contents destinations, layout bounds, caption escaping,
phone scaling, V1 availability and A4 PDF pagination. It rewrites only the generated
sample PDF/screenshots, not source documents or form data.
