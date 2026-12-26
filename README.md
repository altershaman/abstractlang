# abstract language
*Abstractlang is a language for humans and AI to express, examine and develop understanding together. It records knowledge claims through judgments about relationships and their abstractions. [More reasoning...](docs/why.md)*

```abstractlang
// affirmative judgments
roof.house::part.whole              // claim that part.whole relation is abstarction above roof.house relation
house.address::building.location        // another judgment comprising 'house' -- the word symbolizing concept percepted
building.location::object.spatial   // abstractions are chaining and forming tree-like structures

// negating judgment
house.address!part.whole            // claim that part.whole relation is not abstracting house.address relation
```
These two expresson types could cover what we know and how we know anything. That's the core of abstractlang. [Core and more...](docs/core.md)


Try the [vehicle example](examples/vehicle.abstract). It uses a single file to distinguish concepts by domain, group claims into topics, select abstractions for ontologies and attach literal values.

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
node cli/bin/abstractlang.js validate --json /path/to/main.abstract
node cli/bin/abstractlang.js inspect --json /path/to/main.abstract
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
