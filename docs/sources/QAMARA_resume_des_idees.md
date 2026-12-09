# QAMARA BEACHE: Summary of the Main Ideas

*Updated 09/12/2026. Team of two. Status: documentation, designs and clickable prototypes; no production application. V1.1/User Stories are historical sources; later user decisions restore SuperAdmin, require PDF/Excel and add progress-over-time charts.*

---

## 1. The project in one sentence

A web app for SBTH Construction that lets an admin enter the day's data and photos for the **QAMARA BEACHE** site, then **generates the daily report automatically**. PDF and Excel exports are required for the current release; CSV and editable Word are deferred. The current SBTH Word report is the PDF presentation reference.

---

## 2. Starting material

| Source | What it gave us |
|---|---|
| Excel journal | 4 cranes, 11 other machines and vehicles, 56 workers in 4 teams (26, 16, 7, 7), 22 units (blocs and villas) × 5 stages |
| Daily report (Word) | Cover page, contents, effectifs, progress table, about 41 photos, green header band, footer with site name and date |
| Product owner meeting | Roles, tabs taken from the documents, fixed headcount, PDF and Excel exports, first Excel loaded into the database |
| Figma mockups | 18 desktop screens (login, home, report sections, history, export, accounts, administration) |
| Cahier des charges V1.1 and user stories | 54 stories, 13 epics, 2 actors; PDF-first generation, 6 sections, no croquis, US54 versioned regeneration |

Known gaps in the source: some sections listed in the report contents had no usable content (béton et armature has no real table yet), photos and dates are often blank. The Excel tracks **22 units** (blocs and villas) × 5 stages; an older "52 villas" mention is unresolved source context and must not replace the 22-unit tracking table.

---

## 3. Users and roles

- **Admin (rédacteur):** creates/completes the report, imports photos, previews, validates, generates and downloads the PDF; manages authorized accounts.
- **Responsable (2 people):** read-only; consults accessible reports, their data and photos; downloads authorized reports. Draft visibility remains to confirm with SBTH.
- **SuperAdmin:** the most powerful role in the website, restored by the user's latest instruction after V1.1 / the backlog excluded it. Manages privileged administration and authorized user accounts. Its powers must remain audited and must not silently bypass report versioning.
- **SuperAdmin impersonation:** select a user account and act as that person without knowing the username or password, including edits permitted to that user. Impersonating a Responsable remains read-only. This is an authorized support feature, not access to stored passwords. Protected target accounts and approval/notification rules remain to clarify. Proposed safeguards: recent reauthentication/MFA, mandatory reason, visible impersonation banner, short expiry, explicit return to the original session, no nested impersonation, and audit records identifying both the real SuperAdmin and the effective user. Never exceed the target user's permissions while impersonating.
- **No public registration.** Accounts are created by an admin with username and password.
- Earlier decision still open: whether responsables can change their own password, or passwords are changed by a higher role. V1.1 does not settle this.
- Rights must be enforced on the server (including API), not only in the interface (RG08).

---

## 4. The six sections of the report

No croquis section (removed from scope; V1.1/US).

1. **Effectifs:** teams and trades, subtotals and a general total calculated automatically (26 + 16 + 7 + 7 = 56). Initial teams: EMMAKHLI OMAR, Divers, Mensuels, Sécurité. Headcount is considered fixed, to be verified later.
2. **État des grues:** 4 cranes, own dedicated table (designation, photo, entry date, grutier, état de marche).
3. **État des engins et du matériel roulant:** 11 items, separate table (designation, photo, entry date, chauffeur/opérateur, état de marche). States proposed: en marche, en panne, en maintenance.
4. **Béton et armature:** format/fields/units to confirm with SBTH (V1.1 proposal: bloc/villa, nature de l’opération, volume béton m³, quantité armature kg, observations). Explicit "no operation today" option required.
5. **Avancement:** 22 units (blocs and villas) × 5 stages (Fondation, Élévation RDC, Plancher RDC, Élévation R+1, Plancher R+1), values 0–100%; unknown is not the same as 0% (RG03/US26). Do not show unvalidated global progress.
6. **Photos:** import multiple, preview, delete, reorder, optional captions; identify pending/failed uploads and allow relaunch (US34). Photos attached to the selected date report.

---

## 5. Daily workflow

1. Open or create the report for a date (one current report per date, RG01).
2. Optionally copy the previous day's relevant data (never the photos, RG05); the copy is independent.
3. Fill the six sections; the draft is saved.
4. Preview the full document with saved data and images.
5. Validate, generate the PDF, download.
6. Find it later in the history (search by date and status).

A validated report is protected against direct modification (RG07). Authorized corrections are traced and produce a new version / regenerated PDF for the same date (RG07, US54). Keeping every previous version as retained history (US48) is still to confirm with SBTH; US54 V1 does not require it as a blocking condition.

---

## 6. Photos (the heaviest part)

- The product owner takes pictures all day, on an **iPhone**.
- A **"Take picture" button next to "Upload"** opens the camera directly.
- **Never store photos in the database**, only a small record per photo; files go in file storage.
- **Compress on the phone** before upload (long side about 1600 px, JPEG, orientation fixed, HEIC converted), plus a thumbnail. About 200 to 400 KB per photo instead of several MB.
- Rough storage with 40 photos a day: about 3 to 6 GB a year compressed, versus tens of GB uncompressed. Measure real numbers on the real iPhone.
- **iPhone limits:** no upload in the background once the app is closed, so show clear states (waiting, sending, sent, failed), a retry button, and a "keep the app open" warning. Never delete a photo from the phone before it is confirmed sent.
- Keep a day pool of all photos and let the admin choose and order those that go in the PDF.
- Lighter images inside the PDF (about 1200 px) keep the file easy to send.

---

## 7. PDF and exports

- The current SBTH report is the reference for the **PDF**: A4 portrait, cover page, generated contents, deep green header band with page number and site name, footer with site name and date, effectifs and progress tables, photo pages (one or two photos per page depending on proportions/space), no croquis.
- **PDF is the priority deliverable.** Generate from saved data/images; show errors and allow retry without data loss (US43).
- **Excel:** required alongside PDF by the latest user confirmation, overriding its complementary/unconfirmed status in V1.1/US52. Exported data must match saved data. Workbook sheets, photos, formulas and fidelity to the source layout remain to confirm.
- **CSV and editable Word:** deferred; not required for the current release.
- Test the PDF engine early with a photo-heavy report; it can be slow and memory-hungry.
- Do not show a global progress figure unless SBTH validates how it is calculated.

---

## 8. Design

- **Progress-over-time dashboard (new user request):** select one of the 22 blocs/villas and a construction phase to view percentage observations across report dates. Keep phases separate; do not invent an overall average. Missing observations are not zero. Phone, desktop and FigCraft prototypes illustrate this feature; earlier dates are synthetic and labelled. Production date-range, draft visibility and corrected-revision selection rules remain to confirm.
- Identity taken from the report: deep forest green for the header band and main buttons, golden yellow for role rows, bright cyan-blue for totals and progress cells, dark navy for table headers and row labels, white cells with thin black borders.
- Layout: dark green sidebar with the SBTH logo, light content area, cards, status chips, tabs for the report sections, a status strip (date, draft or validated, saved).
- **Printed/legacy progress table:** green banner, navy headers/row labels, white 0% cells and cyan positive values; no pills or red. Interactive UI need not mirror print. The giant spreadsheet was rejected; A/B/C remain studies, with list/detail used in the current browser prototype but not yet a final production selection.
- Current prototypes include daily-report Home, six sections, read-only Responsable views, local photo import, illustrative report preview and SuperAdmin impersonation simulation. Phone/desktop share one demo code source; the future application should share components and business rules too.
- **Phone browser:** viewport-sized interface, bottom navigation and local image/camera picker. **Desktop browser:** explicit wide preview with sidebar and a minimum 1200px canvas, not a phone fallback. Both remain demos, without persistence, real login or finished PDF/Excel generation.
- **Native phone FigCraft:** 73 editable 390×844 frames with navigation hotspots, scrolling content and Foundation-curve studies for 22 units in both roles. The browser dashboard supports all five phases.
- Photos of the villas and the logo were extracted and enhanced for the login panel and the PDF cover; the logo is small and should be replaced by a vector file.
- Arabic right-to-left support is **not confirmed**; French is the base language.

---

## 9. Technical direction

| Topic | Earlier recommendation | Latest cahier des charges / confirmed direction |
|---|---|---|
| Interface | React, installable web app | React with JavaScript (JSX), not TypeScript (user-confirmed) |
| Back end | Supabase (database, login, storage, row-level rules) | Laravel/PHP REST API (V1.1 proposal) |
| Database | Postgres | MySQL (V1.1 proposal) |
| Photos | Browser compression, local queue, file storage | Private storage |
| PDF | HTML template converted by a headless browser | Server-side engine to choose after a test on a photo-heavy report |
| Team setup | GitHub, pull requests reviewed by the other person, local, test and production environments | Git/GitHub |

Current confirmed stack constraint: React + JavaScript (JSX) + Laravel/PHP; no TypeScript application source. Supabase is historical context, not a second backend to implement. REST versus Inertia integration remains open.

**Database recommendation (not selected):** MySQL is the V1.1 proposal and a practical first choice if supported by the intended host. PostgreSQL is also suitable; decide from hosting, team experience and backup/restore support rather than adding both. Store structured report data, account roles, section-completeness states, revision/export metadata and audit events in the database; keep photo/PDF files in private storage. Enforce one current report per site/date, distinguish unknown progress from zero, and use transactions/version checks to avoid lost edits. Set the old-version retention policy separately from the required audited correction flow.

---

## 10. Agile method

- Scrum-light: two-week sprints, sprint planning, short daily check, review with the product owner, retrospective.
- Original backlog: 54 user stories in 13 epics (44 P1, 8 P2, 2 P3). Later SuperAdmin/impersonation and history-dashboard requests are not yet incorporated into that DOCX, and Excel is now required rather than an optional P3 deliverable.
- Needed to make the backlog agile-ready: per-story acceptance criteria, estimates in points, real prioritisation (81% are P1), and a clear first version.

---

## 11. Review of the latest documents: points to settle

- V1.1/backlog describe two actors and exclude SuperAdmin; the user's latest requirement restores SuperAdmin as the highest-privilege role and adds impersonation. Acting as a user includes that user's allowed actions; Responsable stays read-only. First-SuperAdmin bootstrap/recovery, ordinary Admin account-management limits, consent/notification and session safeguards remain open.
- Account rules still open: password rules/reset flow, whether responsables can change their own password, and exact admin-account management scope.
- Initial Excel import is not in V1.1 scope stories. PDF and Excel exports are now required by the user; CSV/Word are deferred.
- Photo needs still need product detail: camera-button UX, compression, HEIC, iPhone limits, and choosing which day-pool photos go into the PDF.
- Team name "Divers" is the V1.1 value (older "Devirs" spelling should be treated as source typo unless SBTH states otherwise).
- Report correction is clarified by RG07/US54: authorized correction is traced and regenerates a new PDF version for the same date. US48 (keeping every previous version) remains to confirm with SBTH.
- Unknown versus 0% in progress is clarified: unknown must not be treated as 0% (RG03/US26); UI still needs an explicit "non renseigné" state.
- Still open: who sees drafts, who validates/signs, and whether responsable can download drafts.
- Missing/operational stories: initial import, first admin/bootstrap, password reset, photo compression/mobile upload resilience, audit, backups, deployment, retention limits.

---

## 12. Open questions for SBTH

1. Format and fields of **béton et armature** (V1.1 proposal exists but is not validated).
2. How many admins; can an admin manage other admins; how is the first admin created/recovered?
3. Do responsables see drafts or only validated reports? Can they download drafts?
4. What should the required Excel export contain: which sheets, photos and formulas, and must it reproduce the source workbook layout? PDF and Excel are confirmed; CSV/Word are deferred.
5. Meaning of "52 villas" versus the 22 tracked units; confirmation of the five stages and of any global progress rule.
6. How long to keep reports and photos; file size/count limits; retention of previous corrected versions (US48).
7. Which iPhone model and iOS version; HEIC or JPEG; Live Photos or 48 MP on; typical connection on site.
8. Language: French only, or French and Arabic.
9. Final logo (vector), final graphic model, budget, hosting, deadline.

---

## 13. Next steps

1. Confirm the open decisions with SBTH (roles/admin scope, draft visibility, béton/armature format, exports, retention/version history, global progress rule).
2. Keep Markdown aligned with V1.1 plus later decisions: six sections without Croquis, three roles, SuperAdmin impersonation, required PDF/Excel, RG07/US54 corrections and dated progress charts.
3. Review existing browser/FigCraft prototypes and approve the interactive Avancement direction; do not force the printed table layout into the phone UI.
4. Prototype the PDF generation with real photos in the first sprint.
5. Measure real photo sizes on the actual iPhone.
6. Start implementation from the Figma screens once the above is settled.

## 14. Project folder and source of truth

Workspace: `/home/is4ko/qamara-platform/`. Product docs are in `docs/`, native designs
in `design/figcraft/`, renders in `design/previews/`, and clickable demos in
`prototypes/phone-browser/` and `prototypes/desktop-browser/`. Demo forms/state and
charts are shared under `prototypes/shared/`; checks live under `prototypes/checks/`.
The native generator is preserved in `design/tools/`.

See [project structure](../14-project-structure.md) and
[decision register](../02-decisions.md). Original DOCX and legacy
design files in Downloads remain unchanged. Future production layout is a recommendation,
not a scaffold or approval of Inertia/database choices.
