# QAMARA Site Journal: Design and Presets

*Version 2. Companion to the needs and environment document. This file covers how the app looks and behaves: identity, design tokens, presets, navigation, screens and export layouts. Team of two. Colors and files are described in words, not by code or file name.*

> **Assumptions to confirm:** colors were judged from the pages of the daily report Word file and are approximate; the SBTH logo file itself has not been received; the three sections still empty in the report (État matériel, Béton et armature, Croquis) are designed as placeholders; the interface language (French only, or French and Arabic) is not confirmed.

---

## 1. Design goals

| Goal | What it means in practice |
|---|---|
| **Feels like the current report** | Same green identity, same table colors, so the product owner recognises it and exports look familiar |
| **One thumb, outdoors** | The main user is on an iPhone on a building site: big targets, strong contrast, few steps |
| **Photos first** | Taking and checking pictures is the busiest action of the day, so it gets the biggest button |
| **Safe by role** | Admins see edit controls; responsables see a clean read-only version; the super admin sees an extra Administration area |
| **Same screen, same print** | What is on screen matches the PDF and Excel as closely as possible |
| **Simple for few users** | About 5 people, none are developers: no hidden menus, short labels |

---

## 2. Identity

Taken from the current report (SBTH Construction, site "QAMARA BEACHE").

| Element | Source in the report | Use in the app |
|---|---|---|
| Logo | SBTH Construction (building mark in green and grey) | Top of the sidebar or header, login page, PDF cover and header |
| Dark green band | Header of every report page | App header, section headers, PDF page header |
| Light green | Cover background | Soft backgrounds, empty states |
| Yellow rows | Role rows in the Effectifs table | Highlight and "to review" accents |
| Blue totals | Total cells in Effectifs, progress cells at 30% or 10% | Totals, key figures |
| Dark navy headers | Header row of the Avancement table | Table headers in the progress grid |
| Site name | "QAMARA BEACHE" (cover, footer) but "QAMARA BECHE" in the header | Use **one spelling** everywhere once the product owner confirms it |

---

## 3. Design tokens

### 3.1 Colors

Colors are described by how they look, based on the daily report. They should be checked against the real logo and the Excel theme before the design is frozen.

| Name | How it looks | Use |
|---|---|---|
| Deep green | Dark, rich forest green, the color of the band at the top of every report page | App header, primary buttons, links on light backgrounds |
| Leaf green | Fresh, medium green | Success, completed progress, accents |
| Pale green | Very light green tint | Soft backgrounds, selected rows |
| Safety yellow | Strong golden yellow, like the role rows in the Effectifs table | Highlights and "to review" accents |
| Sky blue | Bright cyan-leaning blue, like the total cells | Totals and key figures, always with dark text on top |
| Calm blue | A deeper, slightly teal blue | Blue text and blue buttons, where white text stays readable |
| Navy | Dark navy blue, like the header row of the progress table | Table headers, with white text |
| Ink | Near black | Main text |
| Soft grey text | Medium grey with a hint of green | Secondary text |
| Line grey | Very light grey | Borders and dividers |
| White | Pure white | Cards and tables |
| Page tint | Very light grey with a hint of green | Page background |
| Alert red | Strong brick red | Errors, delete, broken down |
| Caution amber | Dark orange-amber | Maintenance, waiting |

**Contrast notes:** white text on the bright sky blue is too faint, so use dark text there or switch to the calm blue. Every text and background pair should be easy to read in strong sunlight, so test them outdoors on the real iPhone.

### 3.2 Status colors

| State | Color | Used for |
|---|---|---|
| Running (en marche) | green | Equipment |
| Maintenance | amber | Equipment |
| Broken down (en panne) | red | Equipment |
| Draft | grey | Report |
| Validated / locked | green with lock icon | Report |
| Waiting / sending / sent / failed | amber / blue / green / red | Photo upload |

Never rely on color alone: every status also has a text label and an icon.

### 3.3 Progress scale (Avancement grid)

| Value | Cell look |
|---|---|
| 0% | Neutral white with grey text |
| 1% to 99% | Light-to-strong blue scale (like the report's blue cells) |
| 100% | Green with a check mark |

### 3.4 Typography

| Use | Choice |
|---|---|
| Latin text | System font stack (San Francisco on iPhone, Segoe UI or Roboto elsewhere) for speed and a native feel |
| Arabic text (if kept) | A clear Arabic web font such as Noto Sans Arabic, Cairo or Tajawal, loaded only when Arabic is selected |
| Numbers | Tabular figures in tables so columns line up |
| Sizes | Body 16 px minimum on phone (also avoids iPhone auto-zoom in inputs), table text 14 px, key figures 28 to 36 px |
| Weights | Regular, semi-bold, bold only |

### 3.5 Spacing, shape, depth

| Token | Value |
|---|---|
| Spacing scale | 4, 8, 12, 16, 24, 32, 48 px |
| Touch target | at least 44 × 44 px (the main camera button larger) |
| Radius | 8 px for inputs and buttons, 12 px for cards |
| Elevation | Flat with 1 px borders; light shadow only for floating buttons and menus |
| Safe areas | Respect iPhone notch and home bar (top and bottom padding) |

---

## 4. Presets

Presets are ready-made combinations the team reuses, so every screen stays consistent.

### 4.1 Theme presets

| Preset | When | Notes |
|---|---|---|
| **Chantier Light** (default) | Daytime, outdoors | High contrast, white cards on light grey |
| **Chantier Dark** | Following the phone's dark mode | Same tokens, dark surfaces, lighter greens |
| **Print / Export** | PDF and Excel only | White background, brand header, no shadows, no interactive elements |

### 4.2 Density presets

| Preset | Where | Behavior |
|---|---|---|
| **Comfortable** | Phones | Large rows (48 px), one column, bottom navigation |
| **Compact** | Desktop and the progress grid | Smaller rows (36 px), more columns, side navigation |

### 4.3 Role presets

| Preset | Who | What changes |
|---|---|---|
| **Super admin** | You | Everything, plus an Administration area: users, roles, structure, import, audit log |
| **Admin** | Site management | Edit controls everywhere, account management for responsables, export |
| **Responsable** | Product owner side | Same screens, **no edit controls**: fields shown as plain text, no add or delete buttons, no camera button, export if allowed |

The read-only version is a **real preset**, not a disabled editor: it is cleaner to read and avoids confusion.

### 4.4 Component presets

| Component | Variants |
|---|---|
| **Button** | Primary (green), secondary (outline), danger (red), floating camera button |
| **Status chip** | Running, maintenance, broken down, draft, validated, waiting, sending, sent, failed |
| **Table** | Report table (yellow rows, blue totals), grid table (navy header, progress cells), plain list |
| **Stepper** | − and + around a number, for headcount |
| **Card** | Summary card (big number and label), section card, photo card |
| **Empty state** | Light green background, short sentence, one button |
| **Toast** | Saved, error, "photo sent" |
| **Confirm dialog** | For delete, reset password, disable account, validate report |

### 4.5 Export presets

| Preset | Output | Rules |
|---|---|---|
| **Daily report PDF** | A4 portrait | Cover, contents, one section per page, photo pages, header and footer as described in the export layout part |
| **Daily report Excel** | Filled copy of the original workbook | Same sheets, formats and colors as the original journal workbook |
| **Photo pages** | Landscape and portrait photos | 2 per page for portrait or 1 per page for landscape, as in the current report, with optional caption |

---

## 5. Layout and navigation

| Device | Navigation |
|---|---|
| **Phone** | Bottom bar with 5 items: Home, Report, Photos, History, More. A floating **camera button** stays visible on the Photos tab (and as a shortcut on Home for admins) |
| **Tablet / desktop** | Left sidebar with the logo and the same entries, wide tables, side-by-side panels |

Sections of the daily report (tabs inside Report), in the order of the current report's contents:

1. Effectifs
2. État matériel
3. Béton et armature *(to define)*
4. Avancement
5. Croquis de repérage *(to define)*
6. Photos

A progress strip at the top of the report shows how many sections are complete, and the report status (draft or validated).

---

## 6. Screens

Text wireframes; real wireframes come next.

### 6.1 Login
Logo, username, password, one button. **No registration link and no "forgot password" link**: a short line says "Contact your administrator". Clear error for a wrong password or a disabled account.

### 6.2 Home
- Today's report card: status (not started, draft, validated), date, sections done.
- Big button "Open today's report" (admin) or "View today's report" (responsable).
- Key figures: total headcount, machines running of total, overall progress, photos today.
- Latest reports list.

### 6.3 Report: Effectifs
Four team cards (Emmakhli, Mensuels, Devirs, Sécurité) with role rows and steppers, a total per team, and a large total at the bottom (56). Colors follow the report: yellow roles, blue totals. Responsable sees numbers only.

### 6.4 Report: État matériel
List of cranes and machines: name, driver, status chip, entry date, small photo. A filter by type and status. Admin edits inline or in a side sheet. *(Columns to confirm from the product owner's page.)*

### 6.5 Report: Avancement
The 22 units × 5 stages grid with the navy header and the progress scale. On a phone the grid scrolls sideways with the unit name pinned. Tapping a cell opens a numeric keypad (0 to 100). Overall percentage shown at the top.

### 6.6 Report: Béton et armature and Croquis
Placeholders until the product owner sends the real pages. The sketch section is expected to be an uploaded or annotated site plan.

### 6.7 Report: Photos (described in the photo experience part)

### 6.8 History
Calendar and list of previous reports with status, number of photos, and quick actions: open, export PDF, export Excel.

### 6.9 Export
Choose the report and format, preview the first pages, download. Shows the file size and a warning if it is over the target.

### 6.10 Accounts (admin and super admin)
List of responsables (and admins for the super admin) with status. Actions: create (username, password with a generate button), reset password, disable, delete. Passwords are never shown after creation. Only allowed actions are visible for each role.

### 6.11 Administration (super admin only)
Users and roles, structure (teams, units, stages), initial import, audit log, backups.

---

## 7. Photo experience (iPhone first)

| Element | Design |
|---|---|
| **Two buttons** | **Take picture** (primary, green, camera icon, opens the camera directly) and **Upload** (secondary, gallery icon), side by side at the top of the Photos tab |
| **Reach** | The camera button sits in the lower half of the screen, within thumb reach |
| **After a shot** | The photo appears at once in a grid with a small status chip; the user can take the next one without any question |
| **Upload status** | Per photo: waiting, sending, sent, failed (with a retry button). A counter shows "12 sent, 3 waiting" |
| **iPhone warning** | While photos are waiting, a banner says "Keep the app open until all photos are sent" |
| **Day pool** | All photos of the day in a grid with thumbnails |
| **Selection for the PDF** | Tap to include or exclude; drag to reorder; a counter shows how many go in the report |
| **Caption and unit** | Optional, added later from a side sheet |
| **Bulk actions** | Select several to delete or include |
| **Viewer** | Full-screen photo with swipe, caption, time taken |
| **Responsable view** | Same grid and viewer, with no camera, upload, delete or reorder |

---

## 8. Export layout (PDF)

Based on the current report. Final details to be checked with the product owner.

| Part | Specification |
|---|---|
| Page | A4 portrait, like the current report |
| Cover | Pale green background, SBTH logo, title "QAMARA BEACHE", subtitle "Spécial Bâtiment Travaux Hajji", "Réalisé par :", cover photo |
| Contents | Generated automatically with correct page numbers, same six entries |
| Header | Dark green band across the page with page number and site name |
| Footer | Site name and report date (for example "30 NOV. 2026") |
| Effectifs page | Same two-column team layout, yellow rows, blue totals, grand total |
| Avancement page | Two blocks, navy header, progress cells |
| Photo pages | 2 portrait or 1 landscape photo per page, centered |
| Colors | The brand colors described earlier |
| Size | Photos compressed; target file size to be agreed |

---

## 9. Arabic and right-to-left (if kept)

- Mirror the layout, not only the text: navigation, tables, steppers and progress grids flip.
- Use direction-neutral spacing (start and end instead of left and right).
- Keep numbers in a consistent digit style and decide Western or Arabic-Indic digits with the product owner.
- Icons with direction (arrows, back buttons) flip; others (camera, check) do not.
- Test the PDF with mixed Arabic and French text.
- Names of roles, machines and units stay as entered; decide whether to store them in both languages.

---

## 10. Accessibility and site conditions

| Need | Rule |
|---|---|
| Sunlight | High contrast, no pale grey on white for important text |
| Dirty or wet hands | Large targets, no small icons alone, confirm dialogs for destructive actions |
| Slow connection | Light pages, skeleton loading, clear "waiting" states |
| Mistakes | Undo or confirm for delete; soft delete behind the scenes |
| Text size | Respects the phone's text size setting |
| Screen readers | Proper labels on buttons and fields |
| Dark mode | Follows the phone setting |

---

## 11. Deliverables for the design phase

| # | Deliverable | Format |
|---|---|---|
| 1 | Moodboard and logo collection | Figma page |
| 2 | Design tokens (colors, type, spacing) | Shared style settings used by the code |
| 3 | Component library with the presets described above | Figma + code |
| 4 | Wireframes for the screens described above (phone and desktop) | Figma |
| 5 | Clickable prototype for the product owner | Hosted page |
| 6 | PDF and Excel export templates | HTML template and Excel template files |
| 7 | Arabic version of the key screens, if Arabic is kept | Figma |

---

## 12. Open design questions

1. Can we have the **SBTH logo** in a clean file (vector or high resolution) and the brand colors?
2. Should the app copy the report's look closely, or can it be more modern while keeping the green identity?
3. **French only, or French and Arabic?** This decides the right-to-left work.
4. Which spelling is right: QAMARA BEACHE or QAMARA BECHE?
5. What do the empty pages (État matériel, Béton et armature, Croquis) look like?
6. Should responsables see a **dashboard**, or go straight to the reports?
7. Light mode only, or also dark mode?
8. Are the reports printed in color or black and white? (This affects the PDF palette.)
9. Which iPhone model and iOS version are used, so the layout and safe areas are tested on it?
10. Are exports expected to look the same on the Excel side (colors, widths, print areas) as on the PDF?

---

## 13. Next steps

1. Get the logo, the three missing report pages, and answers to the open design questions.
2. Build the design tokens and presets as a small design system.
3. Draw wireframes for Home, Report (each section), Photos and Accounts.
4. Make a clickable prototype and review it with the product owner on the real iPhone.
5. Build the PDF template from the current report and compare page by page.
6. Freeze the design, then build the screens.
