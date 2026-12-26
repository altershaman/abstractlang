# abstract language

*Abstractlang is a language for humans and AI to express, examine and develop understanding together. It records knowledge claims through judgments about relationships and their abstractions. [More reasoning...](docs/why.md)*

```abstractlang
// Affirmative judgments
roof.building::part.whole          // part.whole is an abstraction of roof.building.
house.address1::building.location  // The address tells us where the house is.
building.location::object.spatial  // building.location is itself a concretization.

// Negating judgment
house.address1!part.whole          // The address is not a physical part of the house.
```

These two types of expression could capture what we know and how we know it.

Start with [Two homes on Willow Lane](examples/houses/houses_walktrough.md). Open the [start file](examples/houses/houses_walktrough_start.abstract) in Origami and follow the walkthrough, or explore the [completed example](examples/houses/houses_walktrough_complete.abstract) to see how the same judgments support two views of the homes.

The [core language specification](docs/core.md) explains the syntax and meaning of each expression, including domains and nested topics.

## Components

| Directory | Responsibility |
|---|---|
| `core/` | Parsing, expansion, interpretation, selections and type declarations |
| `docs/` | [Language](docs/core.md), [shorthand](docs/sugar.md), [documents](docs/document.md) and [collisions](docs/collisions.md) |
| `service/` | Diagnostics, navigation, completion and semantic tokens |
| `lsp/` | Standard language server over stdio |
| `cli/` | Read-only validation, expansion and inspection for terminals and agents |
| `ide/` | Reference VS Code and Zed clients |
| `extensions/knowledge-structures/` | [How domains, topics and ontologies work together](extensions/knowledge-structures/README.md) |

The standard tools interpret each file independently. The bundled IDE server also highlights `abstractlang` fences in Markdown. External referents, composition and presentation preferences belong to applications.

## Setup and verification

Use Node.js 22+ for repository development and npm dependency installation. The individual runtime packages declare Node.js 20+ support.

```sh
npm ci
npm test
npm run test:types
```

The JavaScript sources run directly. No compilation or bundle build is required for the standard tools.

## Standard tools

```sh
node lsp/bin/abstractlang-lsp.js --stdio
node cli/bin/abstractlang.js validate --json examples/houses/houses_walktrough_complete.abstract
node cli/bin/abstractlang.js inspect --json examples/houses/houses_walktrough_complete.abstract
```

Configure an IDE's LSP client to launch `node` with the absolute path to `lsp/bin/abstractlang-lsp.js` and `--stdio`. Stdout is reserved for protocol messages. See the [LSP guide](lsp/README.md) and [CLI guide](cli/README.md).

## Reference IDE clients

See [ide/README.md](ide/README.md) for VS Code and Zed builds, installation and server configuration. Both clients bundle the parser, service and LSP; their defaults need no source checkout or server override. Zed requires semantic tokens enabled for highlighting, as described in the IDE guide. Their build requirements are separate from the standard language tools.

## Use as a submodule

A consuming repository can pin this source tree as a Git submodule:

```sh
git submodule add https://github.com/altershaman/abstractlang.git vendor/abstractlang
npm --prefix vendor/abstractlang ci
```

For an existing checkout, initialize submodules with `git submodule update --init --recursive`, then install dependencies in the submodule. The consuming repository records the selected abstractlang commit. Updating that commit and rebuilding any generated application artifacts are explicit host-project actions.

Applications may call the libraries directly. Browser consumers can bundle core and the browser-safe `@abstractlang/service/analysis` entry point or selected pure service modules. The Node file resolver is separate. CLI and LSP processes are optional application entry points, not prerequisites for direct library use.

This source repository is licensed under [MIT](LICENSE). Repository metadata points to the existing abstractlang remote; these instructions do not imply that local changes have already been pushed there.
