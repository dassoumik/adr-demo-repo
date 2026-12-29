# adrkit module

Structured decisions for the same fictional account-modernization project. Uses adrkit CLI and MCP 0.20.1.

Run from this directory:

```bash
npm install
npm run adr:lint
npm run adr:explain -- new-services/orders/get-order.js
npm run portal:serve
```

Open http://localhost:4020/.

| Command | Purpose |
| --- | --- |
| `npm run adr:new -- "Decision title" --status proposed` | Create a proposed ADR. |
| `npm run adr:lint` | Validate all records. |
| `npm run adr:explain -- new-services/orders/get-order.js` | Show decisions governing a path relative to this module. |
| `npm run adr:accept -- 0006 --by @alex-architect` | Accept a proposed ADR as a named human ratifier. |
| `npm run adr:graph` | Print relationships between decisions. |
| `npm run adr:queue` | Show decisions awaiting review. |
| `npm run adr:lint-demo` | Demonstrate a lint failure and human approval in a temporary copy. |
| `npm run portal:build` | Generate the static portal into `_site/`. |
| `npm run portal:serve` | Generate and serve the portal on port 4020. |
| `npm run api:serve` | Start the read-only REST server and its portal on port 4021. |
| `npm run mcp:demo` | Ask the MCP server for superseded decisions. |

- `docs/adr/` contains five decisions.
- `new-services/orders/get-order.js` and `reporting/consumer.js` are sample source files.
- `vendor/` contains the adrkit 0.20.1 portal generator and server bundled for Node.js from [mbeacom/adrkit](https://github.com/mbeacom/adrkit/tree/2262993a6e73073fce42022a9352e7100623acfb). They are distributed under Apache-2.0; see `vendor/LICENSE` and `vendor/NOTICE`. The installed adrkit CLI itself has no portal or serve command.
- `scripts/portal.mjs` builds the portal from a temporary snapshot of this module. The upstream portal interprets paths from the Git root; the snapshot keeps the displayed paths relative to `adrkit/` and preserves the `new-services/**` and `reporting/**` matches. The snapshot is deleted after the build.

The REST server listens only on localhost in this configuration and has no authentication. Do not expose it publicly.

See the [tutorial](../TUTORIAL.md).
