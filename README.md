# ADR demo: Log4brains and adrkit

One Git repository showing the same fictional legacy-modernization decisions in two Architecture Decision Record (ADR) tools. An ADR records what a team decided, why it decided it, and which alternatives it rejected.

| Folder | What it demonstrates |
| --- | --- |
| [log4brains/](log4brains/README.md) | Writing plain Markdown ADRs and publishing a searchable knowledge base with a timeline and links between superseded decisions. |
| [adrkit/](adrkit/README.md) | Structured YAML frontmatter, validation, human approval of agent-drafted decisions, mapping decisions to code, a web portal, and REST and MCP access. |

Each folder is an independent module with its own `package.json`, lockfile, dependencies, decisions, and helper scripts. There is a single Git repository at the root.

## Prerequisites

- Node.js 22 or newer, with npm. Log4brains 1.1.0 declares Node.js 18+, and adrkit 0.20.1 requires Node.js 22+. Tested with Node.js 24.24.0.
- Git.
- Internet access for the initial npm install.

No account, sign-up, API key, or Docker installation is needed. The commands below work in the macOS Terminal (zsh or bash) and on Linux.

## Quick start

Download and unzip `adr-demo-repo.zip`, then open a terminal in the extracted folder. The ZIP contains the source files but no Git metadata, so initialize one repository and make an initial commit:

```bash
cd adr-demo-repo
git init -b main
git add .
git commit -m "Add ADR demo"

cd log4brains
npm install
cd ../adrkit
npm install
cd ..
```

If Git asks for your identity before the commit, configure it once:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Run this from the repository root to start Log4brains:

```bash
cd log4brains
npm run adr:preview
```

Open http://localhost:4004/. Stop the server with **Ctrl+C**.

Run this from the repository root to start adrkit:

```bash
cd adrkit
npm run adr:lint
npm run adr:explain -- new-services/orders/get-order.js
npm run portal:serve
```

Open http://localhost:4020/. Stop the server with **Ctrl+C**.

## Recommended demo order

1. **Log4brains:** show the homepage and timeline, open the facade API decision, follow the link from the superseded nightly-batch decision to its replacement, and search for Kafka.
2. **adrkit:** create a practice decision, show a failed lint and human approval, explain which decisions govern a source file, and open the portal, graph, and governance view.

See [TUTORIAL.md](TUTORIAL.md) for the full walkthrough, instructions for recreating both modules from scratch, troubleshooting, and official learning resources.
