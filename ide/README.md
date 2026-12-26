# Reference IDE clients

VS Code and Zed clients use the standard abstractlang LSP. They provide language registration, launch and editor presentation; language behavior lives in core/service. The default server is abstract language-only. Clients can optionally send Markdown documents to a configured referents server; referent interpretation remains outside these clients.

## Build and package

From the repository root, install language dependencies and optional IDE build dependencies separately:

```sh
npm ci
npm --prefix ide ci
npm --prefix ide run build
npm --prefix ide test
npm --prefix ide run package:vscode
```

VS Code and Zed share a generated standard server bundle. Packages appear in `ide/dist/`. Building Zed additionally requires Rust, the `wasm32-wasip2` target and the preview-grammar build described below. Core, service, CLI and source LSP do not require the IDE dependency installation or builds. Source changes require rebuilding bundled clients; a configured source server needs only a restart.

See [VS Code](vscode/README.md) and [Zed](zed/README.md) for installation and server overrides. No extension is installed by these build commands.

## Standalone fenced Markdown

Write a fence labelled `abstractlang`. Each block is tokenized as an independent example and never contributes judgments to an associated file. Other code-fence labels, including the former `abstract`, are not treated as abstract language blocks.

VS Code enables Markdown semantic highlighting through this extension. Zed requires `semantic_tokens: "combined"` or `"full"` for Markdown; see `zed/settings.example.json`. This is an editor display setting, not a server-path or checkout requirement. The same setting enables semantic roles in `.abstract` files. Zed disables semantic tokens by default: https://zed.dev/docs/semantic-tokens.

Public identifiers now use `abstractlang`: the VS Code settings prefix and restart command, Zed language/server names, CLI commands and LSP custom requests. Existing `abstract.*` settings and `lsp.abstract` overrides must be renamed when updating clients. `.abstract` remains the filename suffix.

## Native Markdown previews

VS Code's Markdown-it integration renders `abstractlang` fences with the same core token roles and theme-aware CSS. Zed's native preview uses the visual Tree-sitter grammar in `grammars/abstractlang`; semantic analysis remains in core/service.

For Zed packaging, generated parser C sources are retained, and the grammar Wasm is a build artifact:

```sh
WASI_SDK_PATH=/path/to/wasi-sdk npm --prefix ide run grammar:wasm
npm --prefix ide run package:zed
```

Install the generated `ide/dist/abstractlang-zed/` dev directory, rather than `ide/zed/`. The generated package contains a local grammar source snapshot used only by Zed's dev builder. No commit is made to the main repository. ZIP users run `node prepare.mjs` after extraction, then install the extracted directory. The package needs no main source checkout at runtime. See [Zed installation](zed/README.md).

Only grammar maintainers need `npm --prefix ide run grammar:generate`; generation uses the pinned Tree-sitter CLI and ABI 14. The Wasm grammar test runs when the compiled artifact exists. Neither preview implementation contributes judgments to a graph.
