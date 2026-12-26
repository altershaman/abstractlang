# abstractlang language server

Run `node lsp/bin/abstractlang-lsp.js --stdio` from the repository root or use a [bundled editor client](../ide/README.md). The source server uses the local core and service packages directly. Restart it after source changes. Rebuild the editor packages to update their embedded server.

Each open document is independent. The server provides [navigation](docs/navigation.md), completion, [semantic tokens](docs/semantic_tokens.md), syntax diagnostics, attribute warnings and taxonomy collision warnings. See the [protocol](docs/protocol.md) and [verification checklist](docs/std_lsp.md).
