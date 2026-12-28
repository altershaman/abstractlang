# The abstractlang ecosystem

The language specification in `abstractlang` defines what expressions mean. Anyone can use it to build an independent implementation. Applications that want to share a parser and interpretation rules can use the reference implementation in `abstractlang_core`.

## Repository responsibilities and dependencies

This table describes the planned repository structure. Some components still share a checkout.

A **build-time dependency** supplies code or documentation when building or packaging a product. A **runtime dependency** means the installed product needs another ecosystem repository to be accessible on disk. The table lists direct dependencies only. External prerequisites such as Node.js, Python, a browser or an IDE are outside its scope.

| Repository | Responsibility | Build-time dependencies | Runtime dependencies |
|---|---|---|---|
| `abstractlang` | Language specification, examples, walkthrough and prebuilt Origami | None | None |
| `abstractlang_core` | Reference parser, interpretation, diagnostics and shared analysis | None | None |
| `abstractlang_lsp` | Language server for IDE clients | `abstractlang_core` | None |
| `abstractlang_vscode` | VS Code extension | `abstractlang_lsp` | None |
| `abstractlang_zed` | Zed extension | `abstractlang_lsp` | None |
| `origami` | Knowledge exploration and editing | `abstractlang_core` | None |
| `abstractlang_referents` | Interpretation of external content and attribution to knowledge elements | `abstractlang_core` | None |
| `abstractlang_agents` | CLI, skills and tools for agents | `abstractlang_core`, `abstractlang` | None |

## What ships with each product

- The language server bundles core. Each IDE extension ships with the server and launches its own copy.
- Origami embeds core in a standalone HTML file. The language repository distributes a tested copy of that file when publishing a release. Readers can open it offline.
- The agent CLI bundles core. Agent skills include the language documentation they need. The CLI lives with the skills because agents are its intended users.
- Referents packages its dependencies with its implementation. Origami, the language server and agent tools can each add `abstractlang_referents` as an optional build-time dependency. For example, a build with Markdown support can read concept titles from a Markdown file.

## Versioning

Each product can release independently and should state which language version it supports. The reference implementation follows the published specification. A change to an editor or to Origami can ship without a new language release.
