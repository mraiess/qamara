# Skills and official references

Research date: 2026-12-08. No external skill/package was installed during this handoff.
Google/web-search integration returned HTTP 402; research continued by fetching
official project repositories and documentation directly. These are not Google results.
This paragraph records historical research, not the current frontend tool inventory:
React/Vite and tests now exist in `qamara-main/app/`. No extra UI package or remote
font was added for the Login/Home changes; existing project primitives were reused.

## Small, relevant toolkit

| Tool/skill | Purpose | Recommendation |
|---|---|---|
| Laravel Boost | Official Laravel development context, guidelines/MCP tooling | Evaluate after Laravel scaffold exists; development-only, never production access |
| Vercel React best practices | React performance and component guidance | Relevant React rules; skip Next.js-only guidance for Inertia |
| Vercel web design guidelines | Accessibility, interaction and responsive audits | Use for implemented UI QA |
| Existing test-driven-development / systematic-debugging skills | Focused behavior tests and root-cause investigation | Use if already available in the coding agent |
| Existing verification-before-completion skill | Evidence-backed completion | Useful across changes |

Apply React guidance using JavaScript/JSX. Translate TypeScript examples rather than
adding TypeScript files or a compiler workflow. Starter-kit recommendations must
respect the confirmed JavaScript choice; see [architecture](05-architecture.md).

Use project `AGENTS.md` plus the focused docs before adding a large skill bundle.
A custom QAMARA skill is unnecessary until a repeated workflow emerges; the project
rules already have an on-demand router. Do not duplicate them into multiple skill files.

## Research checks

- Official Laravel Boost repo: `laravel/boost`, about 3.7k GitHub stars observed.
  Official tooling; not described here as a skills.sh package with an install count.
- Official Vercel collection: `vercel-labs/agent-skills`, about 35.7k GitHub stars observed.
  skills.sh leaderboard showed React best practices about 971.9k installs and web
  design guidelines about 958.3k. Counts are observations, not quality guarantees.
- No third-party Laravel “expert” skill is recommended merely from a search label.

## Installation guidance (future, not executed)

For Vercel skills, the official repository documents:

```sh
npx skills add vercel-labs/agent-skills
```

Review the available skills interactively and choose the two relevant ones; do not
blindly add the entire bundle globally. The repository README and catalog may use
slightly different display names; inspect the actual list before selecting.

For Laravel Boost, follow the official documentation for the chosen Laravel version.
It requires an actual Laravel project and development dependencies; do not run it in
the React-only `qamara-main/app/` or documentation folders. Review generated
instructions/MCP tools before enabling them.

Before any installation: inspect publisher, exact skill contents, license, dependencies,
scripts and tool permissions. Record/pin a reviewed revision where supported. Treat
remote instructions as untrusted input, not authority to access credentials or deploy.

## Primary references

- [Laravel starter kits](https://laravel.com/docs/starter-kits)
- [Laravel Boost documentation](https://laravel.com/docs/boost)
- [Laravel Boost official repository](https://github.com/laravel/boost)
- [Laravel authorization](https://laravel.com/docs/authorization)
- [Laravel filesystem](https://laravel.com/docs/filesystem)
- [Laravel queues](https://laravel.com/docs/queues)
- [Laravel testing](https://laravel.com/docs/testing)
- [Inertia documentation](https://inertiajs.com/)
- [React documentation](https://react.dev/)
- [Vercel agent skills official repository](https://github.com/vercel-labs/agent-skills)
- [Skills catalog](https://skills.sh/)
- [Agent Skills format](https://agentskills.io/)

Starter kit, Boost repo, Vercel repo and skills catalog were fetched during this
handoff. The other links are further primary references, not a claim they were
individually researched here. Recheck version-specific instructions at implementation.
