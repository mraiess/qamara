# Photos, exports and print

## Implemented Dev A boundary

`PhotosPage` keeps decoded previews in local session memory; `ServerPhotosPage`
uses optional upload/update/remove callbacks and explicit server acknowledgement.
The Laravel media pipeline below is still proposed, not implemented by these pages.
Desktop offers import only. Identified phone browsers additionally get
`accept="image/*" capture="environment"`; accepting follows the import handler,
cancelling sends nothing, and read-only/pending states keep their restrictions.
Detection uses browser mobile metadata/user-agent, not viewport width. Desktop
resizing does not expose capture; browser/OS decides whether the native picker
opens the camera directly. Physical iPhone/Android acceptance is pending.
Current frontend formats are JPEG/PNG/WebP/GIF; HEIC processing is not implemented.

## Online-first photo flow (proposed)

```text
selected locally -> uploading -> server received -> processing -> ready
                       \              \               \
                        failed/retry   rejected        failed/retry
```

“Sent” must mean server persistence was acknowledged, not merely a local thumbnail.
Processing state must be distinct if thumbnails/compression are not ready.
Use a client operation ID for safe retry; retain local preview and error context.
Do not promise background upload after iOS suspends the page.
Reload-resilient/offline queues need a separate IndexedDB/privacy/storage design.

Proposed pipeline: verify actual image -> auto-orient -> generate optimized thumbnail
and export derivative -> strip unnecessary GPS/EXIF from derivatives -> private storage.
Confirm original retention, compression, image-size limits and HEIC support before coding.
Mobile browsers may produce HEIC; detect unsupported formats and explain the fallback.
Never show a successful thumbnail as proof that every processing job completed.

Caption, unit, included-in-export and order are report-scoped metadata.
Report validation/export must use a consistent ready-photo selection.
Late retries cannot mutate validated report content silently.

## Export design status

- Reference-download behavior: the user requested direct download of the supplied PDF.
  Preserved prototypes and the React fixture workshop download its exact bytes.
  The normal production build excludes that private file and its page images;
  its export page waits for Laravel callbacks.
  This fixed prototype download is distinct from dynamic production PDF generation
  and does not incorporate local edits. The file is kept locally, outside Git.

- Latest reference (10 December 2026): user-supplied
  `QAMARA_BEACHE_Rapport_Engins_Complets.pdf`. The current browser renderer follows
  its eight-page example and filled equipment table, including eight equipment
  photos and two site photos. Historical statuses retain their provenance warning.
  Prior Word-derived PDFs are preserved. Live reports still use entered values and
  uploaded daily photos; the example is an explicitly separate mode.

- Full PDF is the priority deliverable (V1.1 / US35–US43), including cover, accurate
  contents, six sections without Croquis, separate Grues/Engins tables and photos.
- D25 confirms both Product Owner templates must be reproduced without layout,
  section/sheet/column/order, brand or formula redesign. The official Excel source
  `JOURNAL DU CHANTIER QAMARA.xlsx` was supplied 2026-12-18. CSV/Word remain
  deferred. The original is stored privately outside Git (see template inventory below).
- D26–D29: one current validated daily report; Admin/SuperAdmin only; direct
  official export or separate customized copy; optional preview; automatic
  template-based photo inclusion; on-demand generation and action history only.
  No permanent generated files in database or filesystem.
- Legacy portrait A4 grid: design reference, not final selected output.
- Two-page A4 landscape Avancement: separately created alternative; not approved yet.
- Interactive Avancement B is selected (D16); export follows the supplied template,
  not the app UI. D18 phases remain the data model; missing template destinations
  are blockers, never grounds for silently altering the supplied template.
- Existing landscape PDF is an **image-based mockup**, not a production export pipeline.
  Build searchable text/vector tables for production where possible.
- [Report V2](../../prototypes/report-v2/README.md) is the current paginated browser
  report study, reconstructed from the Word source with real HTML text/tables.
  It includes a 39-page source-example PDF and an independent current-data mode.
  This is not the Laravel export engine or a pixel-verified Word renderer; fonts
  may be substituted and the source converter was unable to render the full DOCX.

## Confirmed final PDF sequence (D32)

The user re-supplied `Cahier_des_charges_QAMARA_BEACHE_V1.1.docx` on 2026-12-18
and confirmed its §4.1 PDF structure with site photographs at the end. The
cahier is the functional specification, not a replacement for the official SBTH
report visual template (D25). The generated PDF preserves the following order:

1. Cover: SBTH logo, QAMARA BEACHE, cover image, author and report date as in the model.
2. Contents: generated section titles and actual page numbers; no Croquis.
3. Effectifs: teams, categories, subtotals and total.
4. État des grues: dedicated table, with equipment images where supplied.
5. Engins et matériel roulant: separate table, with equipment images where supplied.
6. Béton et armature: existing approved format/mention; exact fields still O09.
7. Avancement: table of units and phases from authorized revision; template mapping O18.
8. Photos prises du chantier: final pages only, with saved captions when present,
   in report order. Automatically lay out one or two photos per A4 page based
   on proportions and available space, without distortion, accidental cropping,
   blank pages or clipped content. No automatic carry-over of earlier photos.

Keep the template's header/footer, project name, date and automatic page numbering.
Do not move site-photo pages before or between report sections. This does not move
the cover image or machine photographs out of their designated template cells.
Optional preview, access rules, revalidation and temporary artifact policies
remain D26–D31 (these later decisions supersede older contradictory V1.1 rules).

## Production pipeline proposal

1. Authorize effective Admin/SuperAdmin and exactly one current validated report revision.
2. Choose PDF or XLSX and direct or custom mode; optional preview uses same input.
3. Queue after commit if needed, record requester, revision, mode and template version.
4. Populate approved template from immutable source data and automatically include
   report-scoped photos according to its slots. A custom copy may use allowed content
   overrides but does not write back to the report. Use distinct filename/UI label
   for custom copies, without modifying the template layout.
5. Generate a private temporary artifact, size/checksum/status/expiry; no permanent
   binary or output blob in the database.
6. Reauthorize status/download and current validation; reject stale/invalidated jobs.
   Delete temporary files after delivery or bounded expiry/retry cleanup. Keep only
   action history (actor, date, report/revision, format, mode, template version, outcome).
   A browser download is not proof of physical printing.
7. Corrections follow D28: preserve same date, trace changes, revalidate before export.

Separate export view models from React component markup. A server renderer should
not need a logged-in interactive browser session or scrape the current screen.
Evaluate Laravel-compatible PDF rendering against actual fonts, headers, page breaks,
image load, deployment requirements and future Arabic shaping.
Evaluate spreadsheet tooling against the real workbook; do not promise perfect
workbook preservation before a compatibility test.

## PDF acceptance

- Explicit A4 orientation; physical page dimensions verified.
- Repeated context, headers, date and page numbering.
- No clipped rows, controls, edit outlines, save indicators or scroll hints.
- Portrait/landscape/long captions and all 22 unit labels tested.
- Every mapped percentage, including 0% and 100%, matches the frozen revision.
  If applicable phases cannot fit in the fixed model, block acceptance until the
  Product Owner confirms a mapping or revised template; do not silently omit values.
- Table/label type remains readable at actual print size.
- Page breaks never orphan a header or split a short row unnecessarily.
- Dark text on cyan; no red/amber/yellow progress ranges.
- Grayscale still understandable through labels and values.
- Deterministic photo order and meaningful missing-image errors.

## Excel acceptance

Excel is required; preserve the supplied workbook exactly (D25).
Read-only inspection (2026-12-18): four visible sheets in this order:

| Sheet | Observed purpose | Used range | Native formulas | Embedded images |
|---|---|---|---:|---:|
| Feuil1 | Grues | B2:F8 | 0 | 4 |
| Feuil2 | Effectifs du chantier | C5:G28 | 5 | 1 |
| Feuil3 | Engins et matériel roulant | C3:G21 | 0 | 9 |
| Feuil4 | Avancement | C2:H29 | 0 | 1 |

Original has 14 image assets and 5 formulas; no external-link parts detected;
ZIP integrity passed. Preserve original merged cells, dimensions, formatting,
formulas, drawing anchors, order and print settings. Do not use source example
photos or values as live data; replace reference data only in designated slots.
The workbook shows five progress phases through R+1 for all 22 units; D18 has
nine phases for blocs through R+3, reconfirmed as final in D17. The legacy workbook
cannot reduce that scope to R+1. No separate Béton or daily-photo sheet is
present. O18: confirm how the extra data and variable-length categories/equipment
map without breaking the Product Owner template. Never add columns/sheets or
silently truncate information. Template engine/compatibility still require tests.
Original verified at `/home/is4ko/Downloads/JOURNAL DU CHANTIER QAMARA.xlsx`
(outside Git); no copy currently exists at the previously proposed
`qamara-main/previews/desktop/downloads/` location.
SHA-256: `ba4019cc4a34eb6b5458084f6f30bf2c5580ae100988ed3ecd7b7a41413338a0`.
Do not commit this source with embedded images/real data; the official server
template must be provisioned privately and versioned.

Numeric percentages must remain usable as numbers (e.g. normalized 0–1 values with
percentage number formatting, or approved integer convention consistently applied).
Use explicit text for untrusted labels/captions to prevent formula injection.
Validate sheet names, number formats, print areas, repeated headers, freeze panes,
and totals against a real reference workbook.
No macros or external links introduced by the platform.

## CSV acceptance (deferred; future approval required)

Define summary columns, French Excel-compatible encoding/delimiter, date and decimal
conventions. Quote/escape values safely and prevent spreadsheet formula injection.
Export the same authorized saved revision as PDF/Excel; CSV has no photo/page layout.

## Copying yesterday

Copy approved data only. Never duplicate photo files/associations, validations,
signatures, save timestamps, or derived summaries by default.
Explicitly confirm progress carry-forward and cumulative/decrease rules. D30 allows
separate manual selection of earlier authorized photos by Admin/SuperAdmin, keeping
source report/date and image bytes intact; no automatic association carry-forward.
