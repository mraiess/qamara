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
- Latest user confirmation requires **PDF and Excel** for the current release,
  superseding V1.1's unconfirmed/complementary Excel status. CSV and editable Word
  are deferred. Excel workbook contents/layout still require agreement.
- Legacy portrait A4 grid: design reference, not final selected output.
- Two-page A4 landscape Avancement: separately created alternative; not approved yet.
- Interactive Avancement B is selected (D16); export layout need not mirror it.
  Saved revision labels and applicable phases must reflect D18 or the later configuration.
- Existing landscape PDF is an **image-based mockup**, not a production export pipeline.
  Build searchable text/vector tables for production where possible.
- [Report V2](../../prototypes/report-v2/README.md) is the current paginated browser
  report study, reconstructed from the Word source with real HTML text/tables.
  It includes a 39-page source-example PDF and an independent current-data mode.
  This is not the Laravel export engine or a pixel-verified Word renderer; fonts
  may be substituted and the source converter was unable to render the full DOCX.

## Production pipeline proposal

1. Authorize scope/options and choose an immutable report revision.
2. Queue export after transaction commit, recording requester and options.
3. Render a print-specific template from the canonical revision.
4. Use optimized private photo derivatives with bounded memory.
5. Generate private artifact, checksum, size, state and expiry.
6. Reauthorize status and download; apply retention/cleanup policy.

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
- All applicable unit/phase percentages, including 0% and 100%, match the frozen
  revision/configuration. The legacy 110-cell example is not the current phase count.
- Table/label type remains readable at actual print size.
- Page breaks never orphan a header or split a short row unnecessarily.
- Dark text on cyan; no red/amber/yellow progress ranges.
- Grayscale still understandable through labels and values.
- Deterministic photo order and meaningful missing-image errors.

## Excel acceptance

Excel is required; exact workbook structure and layout remain to confirm.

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
Explicitly confirm progress carry-forward and cumulative/decrease rules.
