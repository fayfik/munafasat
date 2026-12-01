# Studies Task Center — prototype

Task app for the SIDF Studies Department (MSD and PSD): a ClickUp-style task centre on top of a process orchestrator, built in the Munafasat design language.

Open `index.html` in a browser (static, no build step).

## What's in it

- **Task Center**: List, Board (drag and drop follows the workflow), Table, Gantt, Calendar and Workload views; filters, saved views, AI insight bar, Ctrl+K search.
- **Task detail**: 8-step process flow with role, person, dates and stage SLA; role-based actions (assign TL / officer, save draft, submit, approve, request changes with a mandatory comment, pause SLA); overview, client & project, documents, report versions and audit trail; AI Copilot with sources, the 6 jump starters and PDF generation.
- **Word workspace**: ribbon, template per report type with Tamkeen+ fields, Draft with AI, selection rewrite / shorten / translate, review comments, track changes, export to .docx and PDF.
- **Dashboards** per role, **Reports library** with smart search, **Analytics**, **Team & workload** (rebalancing, delegation), **Settings** (SLA rules, calendar, escalation, integrations).
- English / Arabic (RTL). Switch person from the profile menu to see each role.

## Files

| Path | Contents |
|---|---|
| `js/data.js` | People, task types, clients, the 26 sample tasks, report library, report templates, Arabic strings |
| `js/core.js` | State, helpers, SLA calculation, workflow engine, AI bridge (live Claude when available, scripted fallback) |
| `js/ui.js` | Shell, router, Task Center views, command palette |
| `js/detail.js` | Task detail, process flow, AI Copilot, workflow dialogs |
| `js/word.js` | Word workspace and export |
| `js/pages.js` | Dashboard, library, analytics, team, settings |
| `css/app.css` | Styles (tokens from the Munafasat theme) |

All names, clients and figures are sample data; changes last for the browser session.
