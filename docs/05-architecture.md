# Proposed React/JavaScript + Laravel architecture

**Status: proposal.** React with JavaScript (JSX) and Laravel/PHP are confirmed;
the integration is not. TypeScript application source is not requested.

**Implemented Dev A boundary:** `qamara-main/app/` is a Vite/React JavaScript
frontend. Its manifest pins React 19.3.1, Vite 8.4.2 and plugin-react 6.3.1;
Node requirement is `^22.12.0 || >=24.0.0`. `FrontendApp` consumes authorized
data, capabilities and optional action callbacks. It uses hash navigation,
component state and in-memory draft caches, with a separate fixture entry.
This does not adopt Inertia, an HTTP API or any backend/runtime/database choice.
See `qamara-main/app/FRONTEND_HANDOFF.md`; do not replace production errors with mocks.

## Recommendation

Use one Laravel application with React/JavaScript (JSX), Inertia and Vite.
Evaluate the official React/Inertia starter as a foundation, subject to adapting its
TypeScript defaults to the confirmed JavaScript requirement. This suits a small
team and internal workflow: one authentication system,
Laravel routing/policies, React screens, and fewer separate deployments.
Use ordinary Laravel conventions before introducing layers or packages.

Phone and desktop should be responsive compositions of the same application,
not separate products or duplicated business logic. The current plain-JavaScript
prototypes already share demo forms/state and charts, but must not be mistaken for
production components. [Structure](14-project-structure.md) lists both the actual
workspace and recommended future Laravel layout.

Alternative: separate React SPA + Laravel API if independent deployment, external API
consumers or a native client are real requirements. It adds authentication/CORS,
contract/versioning and deployment work. Do not build both approaches at once.

The official starter documentation inspected on 2026-12-08 describes Laravel 13.x,
React 19, Inertia 3 and Tailwind 4. This is **research context**, not a pinned version
promise. Resolve versions against hosting, PHP support, package compatibility and
security support when scaffolding. Inspect generated files, do not assume paths/scripts.

The official React starter currently uses TypeScript. Do not accept that default
silently: either adapt its frontend to `.js` / `.jsx` and compatible build/lint
configuration, or integrate React/JavaScript and Inertia into a plain Laravel app.
Evaluate the adaptation cost before choosing the scaffold. Do not introduce a
TypeScript compiler/checking workflow for application code.

## Suggested boundaries

```text
React pages/components
  -> Laravel routes + authenticated requests
     -> Policies + Form Requests
        -> Focused actions for multi-step writes
           -> Eloquent + transactions
           -> Private media + queued processing/export jobs
```

Use controllers for orchestration, Form Requests for validation, policies for access,
and explicit actions for business operations such as ValidateReport, CopyReportData,
SaveProgress and GenerateExport. Do not wrap every Eloquent call in a repository.

Suggested future layout, not files created by this handoff:

```text
app/Actions/Reports/
app/Policies/
app/Http/Requests/
app/Jobs/
resources/js/pages/
resources/js/components/
resources/js/features/reports/
resources/js/features/photos/
resources/js/features/dashboard/
resources/js/contracts/
resources/views/exports/
tests/Feature/
tests/Unit/
```

Share one progress data contract across A/B/C/read-only views and export builders.
Do not model each layout as a separate data structure or persistent table.
Use JavaScript modules and optional JSDoc for payload documentation; `contracts/`
is a proposed place for shared JavaScript validation/normalization helpers, not
TypeScript interfaces. Runtime validation and tests remain necessary.

## Infrastructure suggestions

- PostgreSQL or MySQL chosen for host support; run integration tests on that engine.
- MySQL is the V1.1 proposal and practical recommendation, not an adopted database
  decision. Choose the engine/version after checking hosting and restore tooling.
- Database-backed queue is sufficient initially; add Redis only for measured needs.
- Private filesystem disk initially; object storage if hosting/volume calls for it.
- Web server + PHP runtime + database + queue worker + scheduler.
- Session/cookie auth for same-origin browser app; no JWT stored in localStorage.
- No SSR requirement for an internal journal; validate before adding a Node SSR service.

## Frontend state

Use Inertia props and forms when appropriate. Keep transient UI state local.
Autosave/upload JSON routes can coexist with Inertia page routes without turning
the whole application into a separately deployed API.
Avoid adding a second client cache/global store before its need is established.
Persist source data on Laravel; recompute authoritative totals there.

## Runtime safety

Transactions and row locks must cover report validation against concurrent edits.
Use a revision/version token to prevent lost updates. Queue after commit.
Bound heavy photo/export work with time/memory limits and retries. D25–D30 require versioned private template inputs, immutable validated data, transient private generated files and durable action audit (no permanent document blobs); separate manual photo-association reuse from source asset storage.
Repeated jobs must be idempotent; clear temporary artifacts safely.
See [contracts](07-contracts.md) and [media/export](09-media-and-export.md).
