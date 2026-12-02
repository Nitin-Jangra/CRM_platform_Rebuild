# Platform — complete UI/UX redesign

A full interface redesign of an internal CRM / ERP suite (originally "FitClass"),
covering **86 screens across 5 modules + auth**, built as pure HTML/CSS/JS.

No framework, no build step, no network dependency. Every screen is a working
mock: tabs switch, filters filter, tables search/sort/paginate, modals and
drawers open, kanban cards drag, toasts fire.

## How to view

**Option A — just open it.** Double-click `index.html`. Everything works from
`file://` (no server needed).

**Option B — local server** (nicer URLs, required only if your browser blocks
`file://` scripts):

```bash
cd platform-redesign
python3 -m http.server 8080
# open http://localhost:8080
```

## Where to start

| Page | What it shows |
| --- | --- |
| `index.html` | Screen catalog — all 86 screens with descriptions and module filter |
| `screens/design-system.html` | Living style guide: colors, type, buttons, chips, forms, tables — the exact components the screens use |
| `screens/lms/01-leads.html` | Flagship data table: filters, tabs, bulk actions, add/edit modals, pagination |
| `screens/hrms/01-dashboard.html` | Employee home: check-in hero with live timer, KPIs, leave balances |
| `screens/tms/02-tickets.html` | Ticket desk: search, saved views, detail drawer |
| `screens/admin/09-branding.html` | Tenant theme configurator with live preview |
| `screens/auth/01-login.html` | Split-panel auth; follow links for forgot/reset/invite flows |

## Structure

```
platform-redesign/
├── index.html                  ← gallery / catalog entry point
├── README.md
├── assets/
│   ├── css/
│   │   ├── tokens.css          ← design tokens: palette, type scale, spacing, shadows
│   │   ├── base.css            ← reset + utility classes
│   │   ├── components.css      ← full component library (~1,300 lines)
│   │   └── layouts.css         ← app shell, auth, kiosk, public, state-page layouts
│   └── js/
│       ├── icons.js            ← icon system (I('name')) — ~130 stroke icons
│       ├── data.js             ← seeded mock data (leads, employees, tickets, tasks…)
│       └── ui.js               ← interaction engine: tabs, menus, modals, drawers,
│                                 toasts, table engine, kanban drag, hash state
└── screens/
    ├── design-system.html
    ├── auth/          11 screens   — sign in, branded login, forgot/reset, invites,
    │                               offline, branch picker, change password, 404
    ├── lms/           12 screens   — leads, follow-ups, assignments, analytics,
    │                               WhatsApp inbox, team, role-restricted views
    ├── hrms/          24 screens   — dashboard, attendance (+kiosk, face log),
    │                               planner, leave, payroll, documents, employees,
    │                               org chart, 360 profile, role-restricted views
    ├── tasks/          6 screens   — my tasks (list + kanban), team tasks, scopes
    ├── tms/           11 screens   — workspace, ticket desk, detail, reports,
    │                               public complaint / track / feedback portals
    ├── admin/         11 screens   — console dashboard, team CRUD, API tokens,
    │                               leave/attendance admin, comms, branding, login
    └── super-admin/    3 screens   — platform overview, per-module config
```

## Design language

- **Style**: modern SaaS premium (Linear / Attio reference) — graphite sidebar
  `#16181D`, elevated white surfaces, indigo accent `#5458E8`, light theme only.
- **Type**: Inter (UI) + JetBrains Mono (numbers/code), Google Fonts.
- **Grid**: 4px spacing scale; 12px / 16px radii; soft two-layer shadows.
- **Icons**: single source `assets/js/icons.js` (`I('name', size)`), lucide-style
  1.8px stroke SVGs, injected via `data-*` hooks.
- **Data**: seeded PRNG in `assets/js/data.js` keeps names, phone numbers,
  amounts and dates stable across every screen.

## Branding

All names, logos, copy and data are neutral placeholders ("Platform"). Replace
`--primary` in `assets/css/tokens.css`, the logo markup in each shell, and the
tenant theme in `screens/admin/09-branding.html` to rebrand the whole kit.

## Notes

- Demo data is set around **Mon 30 Nov 2026** (IST) — dates, payrolls and
  punch logs are consistent with that.
- Role-restricted screens (`90-role-*.html`) show the same product as seen by a
  Sales Rep / HR Admin, demonstrating permission-scoped navigation.
- Every interactive element is mock-only: nothing persists, nothing sends.
