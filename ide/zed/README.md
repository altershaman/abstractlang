# abstractlang for Zed

The dev distribution includes the standard parser, service, LSP and a native preview grammar. It supports `.abstract` files, editor semantic tokens in `abstractlang` Markdown fences, and syntax coloring in Zed's built-in Markdown preview. No associated file or frontmatter is required for fenced examples.

## Install the built dev package

Build using the [IDE guide](../README.md), then choose **Install Dev Extension** and select `ide/dist/abstractlang-zed/`. Use this generated directory rather than the source `ide/zed/` directory: it contains the resolved local grammar snapshot and compiled Wasm.

Alternatively, extract `ide/dist/abstractlang-zed-1.0.0.zip`, run `node prepare.mjs` inside its `abstractlang/` directory, then install that directory as a dev extension. Preparation resolves grammar paths within the extracted package. The archive is not a registry installation.

Zed's dev builder requires Git and Rust with `wasm32-wasip2`; Zed may install its WASI build SDK even when using the included precompiled grammar. Node.js 20+ runs the included language server. After installation, the extracted dev directory must remain accessible; the original abstractlang checkout is not used.

## Editor settings and overrides

The native preview uses Tree-sitter syntax coloring. For richer editor semantic colors, use `semantic_tokens: "combined"` as shown in `settings.example.json`. The language/server name is `abstractlang`.

`settings.referents.example.json` shows an optional source-server override for Markdown prose references and attributes. This is separate from fenced-code preview. A source override requires that source checkout and its installed dependencies at runtime; leave the override unset to use the bundled server.

The visual grammar classifies syntax and accepts unfinished fragments. Concept identity, root-abstraction semantics, diagnostics and language validity remain responsibilities of core/service.
