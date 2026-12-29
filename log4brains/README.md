# Log4brains module

A Markdown-based knowledge base for the fictional account-modernization project. Uses Log4brains 1.1.0.

Run from this directory:

```bash
npm install
npm run adr:preview
```

Open http://localhost:4004/.

| Command | Purpose |
| --- | --- |
| `npm run adr:new` | Interactively create an ADR. |
| `npm run adr:list` | List ADRs and their statuses. |
| `npm run adr:preview` | Start the live preview on port 4004. |
| `npm run adr:build` | Build the static site into `.log4brains/out`. |
| `npm run adr:serve` | Serve the static build on port 4014. Build it first. |

- `.log4brains.yml` sets the project name, time zone, and ADR folder.
- `docs/adr/` contains six decisions, the homepage `index.md`, and `template.md`.
- `scripts/serve.mjs` is a small local static-file server.

Log4brains stores statuses as a Markdown list item, for example `- Status: accepted`. Do not use adrkit's YAML format here without converting it.

See the [tutorial](../TUTORIAL.md).
