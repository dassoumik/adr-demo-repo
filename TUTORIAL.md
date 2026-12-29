# ADR demo tutorial

This guide shows how to run the supplied demo and how to create the same two-module repository from scratch. Use Terminal on macOS or a similar shell on Linux. No account or Docker is required.

- [1. Prepare the supplied demo](#1-prepare-the-supplied-demo)
- [2. Run the Log4brains demo](#2-run-the-log4brains-demo)
- [3. Run the adrkit demo](#3-run-the-adrkit-demo)
- [4. Reset the demo before another recording](#4-reset-the-demo-before-another-recording)
- [5. Create the repository from scratch](#5-create-the-repository-from-scratch)
- [6. Troubleshooting](#6-troubleshooting)
- [7. Documentation, tutorials, and videos](#7-documentation-tutorials-and-videos)

## 1. Prepare the supplied demo

Install [Node.js](https://nodejs.org/en/download) 22 or newer and Git. On a Mac, Git is included in the Xcode Command Line Tools; if it is missing, run `xcode-select --install`.

```bash
node --version
npm --version
git --version
```

Unzip the demo and open its folder:

```bash
cd adr-demo-repo
```

If you extracted the ZIP for the first time, create one Git repository at its root:

```bash
git init -b main
git add .
git commit -m "Add ADR demo"
```

Skip those three commands if the folder is already a Git repository. If Git needs your name and email, see [README.md](README.md).

Install each module's pinned dependencies:

```bash
cd log4brains
npm ci
cd ../adrkit
npm ci
cd ..
```

`npm ci` installs exactly what the included `package-lock.json` files specify. You can use `npm install` instead if you want. Global installation is not required.

For recording, use a 16:9 browser window, for example 1920 × 1080, and increase the browser zoom or terminal font size if the text looks small.

## 2. Run the Log4brains demo

Start from the repository root.

### Step 1: List the decisions

```bash
cd log4brains
npm run adr:list
```

You should see six ADRs. Five are **ACCEPTED**, and **Nightly batch sync for reporting** is **SUPERSEDED**.

### Step 2: Open the knowledge base

```bash
npm run adr:preview
```

Wait for the message that the Log4brains preview is running, then open **http://localhost:4004/**.

1. Show the homepage and the **Decision log** timeline on the left.
2. In the main page, click **New services read legacy data through a facade API only**. Point out the **ACCEPTED** status, deciders, and tags.
3. Scroll through **Context**, **Decision**, **Rejected Options**, and **Consequences**. Explain that a developer can see both the rule and the alternatives the team considered.
4. In the left timeline, click **Nightly batch sync for reporting**. It is crossed out and marked **SUPERSEDED**.
5. In the warning banner, click **Reporting reads from the event stream instead of nightly batch**. Scroll to the bottom of the replacement decision to show its **Links** section.
6. Return to the homepage. Type **Kafka** into the search box at the top. Two decisions should appear: **Publish account change events to Kafka for downstream consumers** and **Reporting reads from the event stream instead of nightly batch**.

### Step 3: Create a decision live (optional)

Leave the preview running and open a second terminal in `adr-demo-repo/log4brains`:

```bash
npm run adr:new
```

1. At **Title of the solved problem and its solution?**, enter a title such as `Store audit logs separately`.
2. At **Does this ADR supersede a previous one?**, choose **No**.
3. At **How would you like to edit it?**, choose **Later**.

Log4brains creates a file named `docs/adr/YYYYMMDD-<title-slug>.md` using the current date. To demonstrate replacing a decision, choose an existing decision at the superseding question instead of **No**. The supplied repo already contains a completed example, so you do not need to change those files during the recording.

### Step 4: Build a static site

The preview can remain open. In the second terminal in `adr-demo-repo/log4brains`:

```bash
npm run adr:build
npm run adr:serve
```

The build writes a static website to `log4brains/.log4brains/out`. With the original six decisions, it reports **6 ADRs**. Open **http://localhost:4014/**. This is the kind of output you can publish to a static host such as GitHub Pages.

The build may print webpack "Critical dependency" warnings and a note about Next.js static export. These did not prevent the build from succeeding.

Stop both servers with **Ctrl+C** before continuing, or leave them running; the adrkit demo uses different ports.

## 3. Run the adrkit demo

Start in a terminal at the repository root:

```bash
cd adrkit
```

### Step 1: Validate the supplied decisions

```bash
npm run adr:lint
```

Expected output:

```text
checked 5 records, 0 errors, 0 warnings
```

Open `docs/adr/0002-new-services-read-legacy-data-through-a-facade-api-only.md`. Show the YAML between the two `---` lines. Every record has an ID, title, status, and date. The `affects` field connects this decision to `new-services/**`, so tools know which code it governs.

### Step 2: Show a failed lint and human approval

```bash
npm run adr:lint-demo
```

This repeatable demo uses a temporary copy of the records:

1. It marks the agent-drafted ADR **0005** as `accepted` without a human ratifier. Lint fails with `agent-accepted-requires-ratifier`: a machine-originated record needs a named human ratifier.
2. It sets that temporary record to `proposed` and runs `adr accept 0005 --by @alex-architect`.
3. Lint passes: `checked 5 records, 0 errors, 0 warnings`.

The first lint failure is intentional. The whole script exits successfully after completing the sequence. Your repository files remain unchanged.

To show acceptance manually, create a separate practice decision:

```bash
npm run adr:new -- "Store audit logs separately" --status proposed
```

In the supplied repo this creates `docs/adr/0006-store-audit-logs-separately.md`. Open it and replace `deciders: []` with:

```yaml
deciders:
  - team:architecture
```

Fill in the context, decision, and alternatives, then run:

```bash
npm run adr:queue
npm run adr:accept -- 0006 --by @alex-architect
npm run adr:lint
```

The default status of a new adrkit record is `draft`. A record must be `proposed` before `adr accept` can accept it, and an accepted record needs at least one decider.

### Step 3: Find the decisions that govern code

```bash
npm run adr:explain -- new-services/orders/get-order.js
```

The result is ADR **0002**, the facade API decision. It matches for two reasons: the decision's `new-services/**` pattern, and the `// @adr 0002` comment at the top of the sample file.

```bash
npm run adr:explain -- reporting/consumer.js
npm run adr:graph
```

For reporting, **0005** is the current decision. **0003** appears under **Historical records (not binding)**, followed by **superseded by 0005**. The graph also shows that 0005 relates to 0004, the Kafka decision.

Always pass paths relative to the `adrkit/` folder, not the repository root.

### Step 4: Open the adrkit portal

```bash
npm run portal:serve
```

Open **http://localhost:4020/**.

1. On **Records**, show four accepted decisions and one superseded decision. Type `kafka` into the filter box.
2. Clear the filter and click **0002**, **New services read legacy data through a facade API only**. Show its metadata and decision text.
3. Return to **Records** and open **0005**. Click **SUPERSEDES 0003** to open the old decision. The old decision links back through **SUPERSEDED BY 0005**.
4. Click **Graph** in the top navigation. Click **Fit** if needed. The arrow from 0005 to 0003 is the superseding relationship. Select **relates to** to show the additional relationship to 0004.
5. Click **Governance by path** and enter `new-services/orders/get-order.js`. The portal shows 0002 as the governing decision. Try `reporting/consumer.js` to see 0005 as current and 0003 as history.

Direct links:

- Records: http://localhost:4020/#/
- Facade decision: http://localhost:4020/#/adr/0002
- Graph: http://localhost:4020/#/graph
- Governance: http://localhost:4020/#/paths

The portal is a static snapshot. If you edit a decision, stop the server and run `npm run portal:serve` again. You can also build without serving:

```bash
npm run portal:build
```

### Step 5: Query decisions through MCP and REST

```bash
npm run mcp:demo
```

This starts the local Model Context Protocol server, calls `list_superseded`, and prints 0003 and its replacement, 0005. Add `-- --json` to print the complete response:

```bash
npm run mcp:demo -- --json
```

To connect an MCP client such as Cursor or Claude Desktop, use the included launcher, which automatically finds the Git root. Replace the example path with the absolute path on your computer:

```json
{
  "mcpServers": {
    "adrkit": {
      "command": "node",
      "args": ["/absolute/path/to/adr-demo-repo/adrkit/scripts/mcp.mjs"]
    }
  }
}
```

For the REST API, run:

```bash
npm run api:serve
```

Leave it running and use another terminal:

```bash
curl "http://127.0.0.1:4021/api/v1/corpora/demo/records"
curl "http://127.0.0.1:4021/api/v1/corpora/demo/records/0002"
curl "http://127.0.0.1:4021/api/v1/corpora/demo/governing?path=new-services/orders/get-order.js"
```

The API returns JSON. You can also open http://127.0.0.1:4021/ for the server's portal and http://127.0.0.1:4021/openapi.json for its API description. After changing records, restart the API server to make sure it displays the latest state. The REST `governing` endpoint checks `affects` patterns; use `adr explain` to also see source-file markers.

## 4. Reset the demo before another recording

From the repository root, first inspect your changes:

```bash
git status --short
```

If you created any practice Log4brains or adrkit records and want to discard them, delete those new files manually. To restore edited tracked decisions to the last commit:

```bash
git restore -- log4brains/docs/adr adrkit/docs/adr
```

This discards uncommitted edits to those decisions. Save anything you want to keep first.

## 5. Create the repository from scratch

Skip this section if you only want to run the supplied demo. Create a separate directory alongside the supplied `adr-demo-repo`, and keep the supplied folder available so you can copy sample decisions and helper scripts.

### Step 1: Create one Git repository

Run this in the parent directory that contains the supplied `adr-demo-repo`:

```bash
mkdir adr-from-scratch
cd adr-from-scratch
git init -b main
mkdir log4brains adrkit

cat > .gitignore <<'EOF'
node_modules
.log4brains/
_site/
.adrkit-corpus.json
.DS_Store
EOF

git add .gitignore
git commit -m "Create ADR demo repository"
```

Make this initial commit before initializing Log4brains. Log4brains requires an existing Git commit.

### Step 2: Set up Log4brains

From `adr-from-scratch`:

```bash
cd log4brains
npm init -y
npm pkg set private=true
npm install --save-dev --save-exact log4brains@1.1.0
npm exec -- log4brains init
```

Answer the prompts:

| Prompt | Answer |
| --- | --- |
| Continue? | Yes |
| What is the name of your project? | Account Modernization |
| Which statement describes the best your project? | Simple project (only one ADR folder) |
| In which directory do you plan to store your ADRs? | ./docs/adr |

You should see **Log4brains is configured!** Log4brains creates `.log4brains.yml`, a template, a homepage, and two introductory ADRs. Its welcome text refers to the project's root folder; run it inside each module, which acts as the root for that tool.

Add npm scripts:

```bash
npm pkg set scripts.adr:new="log4brains adr new"
npm pkg set scripts.adr:list="log4brains adr list"
npm pkg set scripts.adr:preview="log4brains preview --port 4004 --no-open"
npm pkg set scripts.adr:build="log4brains build"
```

Create a practice decision:

```bash
npm run adr:new -- "Archive old audit logs"
```

Choose **No** when asked whether it supersedes a previous decision, then choose **Later**. Open the file printed by the command and replace its contents with:

```markdown
# Archive old audit logs

- Status: accepted
- Deciders: Architecture team, Platform team
- Date: 2026-12-28
- Tags: audit

## Context

Audit logs grow every day and make the primary database harder to maintain.

## Decision

Move audit logs older than one year to separate archive storage.

## Consequences

The primary database stays smaller, but retrieving older logs takes longer.
```

Create a replacement:

```bash
npm run adr:new -- "Archive audit logs after six months"
```

Choose **Archive old audit logs** as the decision to supersede, then choose **Later**. Log4brains links the two files. Edit the new file, set its status to `- Status: accepted`, complete its other metadata, and write its context, decision, and consequences.

```bash
npm run adr:list
```

Delete these two practice files if you want the same set of decisions as the supplied demo. The following commands remove only those practice files:

```bash
rm docs/adr/*-archive-old-audit-logs.md docs/adr/*-archive-audit-logs-after-six-months.md
```

Copy the supplied configuration and sample decisions. Initialization creates two introductory ADRs dated to the current day; remove those before copying the dated samples:

```bash
rm docs/adr/*-use-log4brains-to-manage-the-adrs.md docs/adr/*-use-markdown-architectural-decision-records.md
cp ../../adr-demo-repo/log4brains/.log4brains.yml .
cp ../../adr-demo-repo/log4brains/docs/adr/2026* ../../adr-demo-repo/log4brains/docs/adr/index.md ../../adr-demo-repo/log4brains/docs/adr/template.md docs/adr/

mkdir -p scripts
cp ../../adr-demo-repo/log4brains/scripts/serve.mjs scripts/
npm pkg set scripts.adr:serve="node scripts/serve.mjs .log4brains/out 4014"

npm run adr:list
npm run adr:build
npm run adr:preview
```

The list should show six ADRs, and the build should generate six ADRs. Open http://localhost:4004/, then stop the preview with **Ctrl+C**. You can skip the copying step and write your own decisions if you are starting a real project.

### Step 3: Set up adrkit

From `adr-from-scratch/log4brains`:

```bash
cd ../adrkit
npm init -y
npm pkg set private=true
npm install --save-dev --save-exact @adrkit/cli@0.20.1 @adrkit/mcp@0.20.1

npm pkg set scripts.adr:new="adr new"
npm pkg set scripts.adr:lint="adr lint"
npm pkg set scripts.adr:explain="adr explain"
npm pkg set scripts.adr:accept="adr accept"
npm pkg set scripts.adr:graph="adr graph --format terminal"
npm pkg set scripts.adr:queue="adr queue"
```

adrkit does not require an initialization command. Its first `adr new` command creates `docs/adr/`. In an empty project, you could instead run `npx @adrkit/cli@0.20.1 new "Use Architecture Decision Records"` to create the first record without a local installation.

Create the first decision:

```bash
npm run adr:new -- "Use Architecture Decision Records" --status proposed
```

Expected output includes:

```text
docs/adr/0001-use-architecture-decision-records.md
```

Open that file and replace its contents with:

```markdown
---
schemaVersion: 0.2.0
id: "0001"
title: Use Architecture Decision Records
status: proposed
date: 2026-11-02
deciders:
  - team:architecture
tags:
  - documentation
affects:
  - type: path
    pattern: docs/adr/**
provenance:
  authoredBy: human
---

# ADR-0001: Use Architecture Decision Records

## Context

New engineers need to understand why the team divided the monolith into services.

## Decision

Record each architecture decision as a Markdown file and review it with the code.

## Consequences

The team retains the reasons behind its decisions, but must maintain those records.
```

Accept and validate it:

```bash
npm run adr:accept -- 0001 --by @alex-architect
npm run adr:lint
```

Create the facade decision and a small source file:

```bash
npm run adr:new -- "New services read legacy data through a facade API only" --status proposed
mkdir -p new-services/orders reporting
cat > new-services/orders/get-order.js <<'EOF'
// @adr 0002
// Fictional sample: read the customer through the facade API.
async function getOrder(orderId, accountId, facade) {
  const account = await facade.getAccount(accountId);
  return { orderId, accountStatus: account.status };
}

module.exports = { getOrder };
EOF
```

In `docs/adr/0002-new-services-read-legacy-data-through-a-facade-api-only.md`, replace the generated frontmatter, including its surrounding `---` lines, with:

```yaml
---
schemaVersion: 0.2.0
id: "0002"
title: New services read legacy data through a facade API only
status: proposed
date: 2026-11-05
deciders:
  - team:architecture
  - team:accounts
tags:
  - modernization
  - api
affects:
  - type: path
    pattern: new-services/**
provenance:
  authoredBy: human
---
```

Write the decision below the frontmatter, then accept it:

```bash
npm run adr:accept -- 0002 --by @alex-architect
npm run adr:lint
npm run adr:explain -- new-services/orders/get-order.js
```

Create the remaining decisions in order:

```bash
npm run adr:new -- "Nightly batch sync for reporting"
npm run adr:new -- "Publish account change events to Kafka for downstream consumers"
npm run adr:new -- "Reporting reads from the event stream instead of nightly batch" --status proposed
```

Copy the completed sample records over those generated files:

```bash
cp ../../adr-demo-repo/adrkit/docs/adr/0003-*.md ../../adr-demo-repo/adrkit/docs/adr/0004-*.md ../../adr-demo-repo/adrkit/docs/adr/0005-*.md docs/adr/
cp ../../adr-demo-repo/adrkit/reporting/consumer.js reporting/consumer.js
npm run adr:lint
```

The result should be `checked 5 records, 0 errors, 0 warnings`. These records demonstrate both sides of a superseding relationship:

- **0003** has `status: superseded` and `supersededBy: "0005"`.
- **0005** has `supersedes:` containing `"0003"`, and `relatesTo:` containing `"0004"`.
- **0005** also records `provenance.authoredBy: agent-drafted` and `provenance.ratifiedBy: "@alex-architect"`.

Create both related records before validating the completed set. Referencing a record that does not exist yet causes a dangling-reference error.

### Step 4: Add the adrkit portal, REST, and MCP helpers

The adrkit 0.20.1 CLI does not include a web-server command. This demo includes Node.js bundles of the upstream portal generator and REST server, so you do not need Docker or Bun. Still in `adr-from-scratch/adrkit`, copy them and the supporting scripts:

```bash
cp -R ../../adr-demo-repo/adrkit/vendor ../../adr-demo-repo/adrkit/scripts .
npm pkg set scripts.adr:lint-demo="node scripts/governance-demo.mjs"
npm pkg set scripts.portal:build="node scripts/portal.mjs"
npm pkg set scripts.portal:serve="node scripts/portal.mjs && node scripts/serve.mjs _site 4020"
npm pkg set scripts.api:serve="node scripts/server.mjs"
npm pkg set scripts.mcp:demo="node scripts/mcp-demo.mjs"
npm run portal:build
```

### Step 5: Commit and run

```bash
cd ..
git add .
git commit -m "Add Log4brains and adrkit modules"
```

Continue with sections 2 and 3, using `adr-from-scratch` as your repository root. To publish your own copy, create an empty repository with your Git hosting provider and push this single root repository there.

## 6. Troubleshooting

| Problem | Fix |
| --- | --- |
| `node: command not found`, unsupported engine, or syntax errors | Check `node --version`. Install Node.js 22 or newer to run both modules. Log4brains 1.1.0 declares Node.js 18+; adrkit 0.20.1 declares Node.js 22+. If you use nvm, run `nvm install 22` and `nvm use 22`, then reinstall dependencies. The demo was tested on Node.js 24.24.0. |
| `log4brains: command not found` or `adr: command not found` | Use the npm scripts from inside `log4brains/` or `adrkit/`. Neither tool needs a global installation. If an npm script cannot find its tool, run `npm ci` in that module. |
| Log4brains says the current branch has no commits, or initialization fails with `docs/adr/.md` | Initialize Git at the root and make an initial commit before running `log4brains init`. |
| Log4brains cannot find its configuration | Run the command inside `log4brains/`, where `.log4brains.yml` is located. Its `adrFolder` is `./docs/adr`, relative to that module. |
| Log4brains shows a decision as draft | Use a Markdown list item such as `- Status: accepted`. Replace the template's whole status placeholder, leaving only one status. For a replaced decision use `- Status: superseded by [new-file-name](new-file-name.md)`, with the actual filename. |
| adrkit lint reports missing or invalid fields | adrkit uses YAML frontmatter between two `---` lines at the top of the file. Include `id`, `title`, `status`, and `date`; quote IDs, for example `id: "0002"`. Use lowercase values such as `status: proposed` or `status: accepted`. Unknown frontmatter fields are errors. |
| `agent-accepted-requires-ratifier` | Set the agent-drafted record to `proposed`, then run `npm run adr:accept -- 0005 --by @alex-architect`, using the appropriate record ID. |
| adrkit refuses to accept a record | Only `proposed` records can be accepted. Add at least one item under `deciders`, and fix any lint errors first. |
| `adr explain` cannot find a decision | Run from `adrkit/` and use `new-services/orders/get-order.js`, without an `adrkit/` prefix. |
| MCP says the configured repository root is not a Git worktree | MCP needs the Git repository root. Initialize Git and commit at the demo root. Use the included launcher, or set `--cwd` to the repository root and `--dir` to `adrkit/docs/adr`. |
| The upstream adrkit portal shows fewer governed files in a monorepo | Use `npm run portal:serve`. Its wrapper builds from a temporary snapshot so paths stay relative to `adrkit/`. The upstream generator itself interprets paths from the Git root. |
| adrkit REST server returns 503 or cannot start | It needs an initial Git commit. Start it with `npm run api:serve`, which writes the ignored `.adrkit-corpus.json` sidecar that the server requires. |
| Port already in use (`EADDRINUSE`) | Stop the earlier server with **Ctrl+C**. On macOS or Linux, find the process with `lsof -nP -iTCP:4004 -sTCP:LISTEN`, replacing 4004 with the occupied port. Ports used here are 4004, 4014, 4020, and 4021. |
| A portal or preview page does not show edits | Log4brains preview reloads Markdown changes. Rebuild and restart the adrkit portal or restart the REST server. |
| npm prints warnings during installation or building | Log4brains depends on some older packages and prints deprecation warnings. The supplied versions still install, build, and run successfully. |
| Do I need Docker? | No. Both CLIs, the Log4brains preview and static build, the adrkit portal, and the adrkit REST and MCP servers run without Docker in this demo. adrkit also offers container-based deployment, but it is optional here. |

## 7. Documentation, tutorials, and videos

### Log4brains

- [Log4brains GitHub repository](https://github.com/thomvaill/log4brains): official source, features, and project overview.
- [Log4brains getting started guide](https://github.com/thomvaill/log4brains#-getting-started): official installation, initialization, creation, and preview instructions.
- [Log4brains configuration FAQ](https://github.com/thomvaill/log4brains#how-to-configure-log4brainsyml): official configuration reference.
- [Log4brains live example](https://thomvaill.github.io/log4brains/adr/): the Log4brains project's own decisions, published with the tool.
- [Log4brains demo video](https://www.youtube.com/watch?v=HDEwOCn9T0w): short screencast on the Bluebricks YouTube channel, linked by the official Log4brains README.

### adrkit

- [adrkit home](https://adrkit.dev/): official project site.
- [adrkit quickstart](https://adrkit.dev/quickstart/): official step-by-step introduction.
- [adrkit command reference](https://adrkit.dev/commands/): all CLI commands.
- [adrkit JSON Schema](https://adrkit.dev/schema/): supported frontmatter fields and validation rules.
- [adrkit in CI](https://adrkit.dev/ci/#publish-a-decision-portal-to-github-pages): continuous integration and publishing the static decision portal to GitHub Pages.
- [adrkit MCP setup](https://adrkit.dev/mcp/): connecting coding agents to decisions.
- [adrkit GitHub repository](https://github.com/mbeacom/adrkit): official source and documentation.
- [An Unenforceable ADR Is a Wish: Building adrkit](https://www.markbeacom.com/blog/architecture/adr/adrkit): article by adrkit's author explaining the project's motivation and capabilities.

No official adrkit video or recorded talk was found in the project's README or documentation while preparing this guide.

### Architecture Decision Records in general

- [ADR GitHub organization site](https://adr.github.io/): background on Architecture Decision Records and links to templates and tools.
