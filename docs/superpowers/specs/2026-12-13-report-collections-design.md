# Report collections — approved direction

## Intent and scope

The user wants report Effectifs grouped into dynamically added teams, each
containing freely named categories and a headcount per category. Team totals are
the sum of their categories; the site total is the sum of team totals.
Grues and Engins keep their existing forms and independent groups, with an add
action for each. Category names are free text, explicitly confirmed by the user.

## Approach

Extend the existing React/JSX editors and their draft/snapshot state rather than
adding a second form system or a global category catalogue. A predefined category
list contradicts the user's free-entry choice. No dependency or transport change
is needed.

## Implementation calls

- Share one staffing editor between normal and fixture routes.
- New teams/categories/equipment receive stable local draft IDs. Their names and
  values start blank; no default headcount, date or equipment status is invented.
- Nested staffing shape: `{ id, label, categories: [{ id, label, count }] }`.
  Counts are nonnegative safe integers; blank is not zero. Derive totals rather
  than trusting submitted aggregate values.
- Preserve legacy supplied `{ id, label, count }` team rows without fabricating a
  category or silently discarding their counts. They remain readable/editable as
  aggregate-only rows until a real category breakdown is supplied.
- Keep draft retention, explicit cancellation, server acknowledgement and version
  checks. Additions are permitted only in editable, unlocked reports, including
  initially empty groups.
- Update normal and fixture summaries and report previews to read saved category
  data and derived totals, never unsaved drafts. Leave the exact supplied PDF alone.
- Laravel persistence, catalogue administration, new equipment fields and deletion
  policies are outside this request.

## Acceptance

Create two teams with freely named categories; entering 3 + 4 and 5 produces team
totals 7 and 5 and site total 12. Add a crane and an engine independently, preserve
them across navigation, reset unsaved additions, and reject unauthorized edits.
Mobile layouts remain usable. Legacy report data keeps its original counts.
