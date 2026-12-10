# Supplied PDF reference assets

Current report reference:
`QAMARA_BEACHE_Rapport_Engins_Complets.pdf` (8 pages), provided by the user
from Downloads. SHA-256:
`fbe267e51adbab488dda39685490029f040c2a4fd85c777cddfe87b0cf418fc3`.
The original PDF is not modified.

Optimized JPEG copies in `equipment-assets/` are ignored by Git. They contain
the logo, composed cover image, cropped crane photos 2–4, eight equipment
photos (rows 1–5, 9–11) and two site photos. Crane 1 and equipment rows 6–8
intentionally have no photograph. All browser asset links are relative.

Regenerate privately from the project root:

```bash
python3 prototypes/report-v2/tools/extract_pdf_reference_assets.py \
  "/home/is4ko/Downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf"
```

Requires installed `pdfimages` and Pillow. The fixed image mapping is specific
to this supplied PDF, not a general PDF importer.

`equipment-reference.js` transcribes labels, operators and historical statuses
from the supplied PDF. It does not claim the cited workbook was independently
verified or that 2025 equipment statuses are valid today. Missing dates stay empty.
Local edits in the equipment cards feed the live report and reset on reload.
