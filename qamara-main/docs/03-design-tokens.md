# Design tokens and visual implementation guidance

Baseline: actual FigCraft files inspected 2026-12-08. Values below consolidate their
useful tokens; they are not a claim that every legacy screen is consistent.
Avancement direction B is selected; see D16–D18 for the current phase profiles.

## Semantic palette

### Current React implementation

`qamara-main/styles/tokens.css` is the implemented shared baseline;
`qamara-main/app/src/styles/app.css` maps legacy names and scopes refinements.
D22/D23 approve Login/Home forest green `#103C27`, Login off-white `#F7F8F7`
and local green focus `#216341`. These are page-scoped rules, not changes to
legacy export colors or every other page. Inter/Arial/sans-serif is a font stack;
no remote font was installed.

Login uses an unchanged, proportionally scaled logo with a modest white surround,
a desktop form up to 440px, 6px controls and 8px logo surround. Home cards use
8px corners, soft-green hover/focus and reduced-motion support. The table below
retains the earlier design-study palette; it is not a complete inventory of
the implemented stylesheet.

| Proposed token | Hex | Purpose |
|---|---|---|
| `brand.deep` | `#1F5C2E` | Existing dark sidebar/identity |
| `brand.primary` | `#548235` | Primary actions, progress bars |
| `text.primary` | `#20312A` | New alternatives’ main text |
| `text.strong` | `#203764` | Navy values and hierarchy |
| `text.secondary` | `#56675D` | New alternatives’ secondary text |
| `surface.page` | `#F5F7F5` | Calm page background |
| `surface.base` | `#FFFFFF` | Cards, editors, printed paper |
| `surface.subtle` | `#EDF2EC` | Secondary controls |
| `surface.selected` | `#E8F0E3` | Selected building |
| `border.default` | `#DCE4DE` | Dividers, component boundaries |
| `progress.track` | `#E5EBE5` | Noninteractive bar background |
| `report.navy` | `#203764` | Legacy export grid headers/labels |
| `report.cyan` | `#00B0F0` | Legacy export grid values >0%, including 100% |
| `report.border` | `#000000` | Legacy print grid rules |
| `status.success` | `#2E7D32` | Success with label/icon |
| `status.warning` | `#8A5A00` | Proposed accessible warning text |
| `status.danger` | `#B42318` | Proposed error/destructive text |

Keep `report.*` separate from UI semantics. Bright cyan uses black/navy text,
never white. Warning/error colors may appear in equipment/upload states, not as
traffic-light ranges inside the legacy Avancement grid.
Every status needs a text label; bars must also show numeric values.

Legacy main text includes `#1A2C24`, secondary `#6B7C72`, page `#F7F8F6`.
Prefer one approved semantic palette when building, rather than reproducing all variants.

## Type

- Inter, with system sans-serif fallback; use legitimate self-hosted font assets or
  a reviewed source, not image text.
- Body and editable mobile inputs: 16px recommended minimum.
- Standard readable table/data text: 14–16px. Export minimum target: 10–12pt,
  measured in the PDF’s physical units rather than equating screenshot px with pt.
- Compact metadata: 12–13px only where secondary; do not copy legacy 8–10px labels.
- Headings: 20 / 24 / 28px. Key metric: 28–36px.
- Weights: 400, 600, 700. Use tabular numerals for comparable numbers.
- Line height: 1.4–1.5 for prose; 1.25–1.4 for short labels.
- Align labels left, numeric comparisons consistently right or centered by component.

## Spacing and shape

Spacing scale: 4, 8, 12, 16, 24, 32, 48px.
Control target: at least 44×44px; comfortable rows 48px or more.
Buttons/inputs: 8px radius proposed; cards 8–12px maximum if chosen.
The comparison mockups use square surfaces; do not round everything automatically.
Legacy report grid cells stay square, flat and border-based.
Minimal shadows; use them only for floating layers, not every card.

## Layout and accessibility

The React app is full viewport (D20), with a 224px sidebar when space permits.
Login is the exception: no application navigation at any size, split 55/45 on
desktop and stacked below 768px. Historical measurements below are references,
not instructions to restore a preview/device frame.

Desktop reference 1440×900, sidebar 260px, content padding 32px.
Phone reference 390×844, content padding 16px. These are test viewports, not fixed
application dimensions. Legacy 1800px Avancement canvas is not a screen-height target.

Suggested responsive behavior: one column on phones, optional two-column content on
medium screens, persistent sidebar only when space permits. Test 320/390/768/1440px.
Use logical CSS properties (`padding-inline`, `inset-inline-start`) for future RTL.
Respect safe areas and browser text enlargement.

WCAG AA targets: 4.5:1 for normal text, 3:1 for large text, and applicable 3:1
non-text contrast for controls/focus. Check actual composited pairs and states.
Proposed focus ring: 2px navy with a 2px offset; verify on dark surfaces.

## Illustrative future CSS (not an implemented stylesheet)

```css
:root {
  --color-brand: #548235;
  --color-ink: #20312a;
  --color-surface: #ffffff;
  --color-page: #f5f7f5;
  --color-line: #dce4de;
  --space-content: 1rem;
}
.numeric-value { font-variant-numeric: tabular-nums; }
```

Map tokens once into the chosen CSS/Tailwind setup. Do not scatter per-screen hex
values or let starter-kit defaults replace the approved brand.
