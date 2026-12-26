# abstract language for VS Code

Reference client for `.abstract` files using the standard abstractlang LSP. It supports attribute hover, navigation, completion, diagnostics and semantic colors as supplied by the server. Markdown attachment is opt-in and requires a configured referents server.

Build with the [IDE instructions](../README.md), then use **Extensions: Install from VSIX** and select `ide/dist/abstractlang-1.0.0.vsix`. The package includes the standard server. Run **abstract language: Restart Language Server** after changing configuration.

For development, set `abstractlang.server.path` to the absolute path of this checkout's `lsp/bin/abstractlang-lsp.js`. Install root npm dependencies first. Leave the setting empty to use the bundled server. abstract language defaults enable semantic highlighting and inlay hints and disable CodeLens. Editor themes control presentation.

## Referent Markdown support

Configure both settings and restart the language server:

```json
{
  "abstractlang.server.path": "/absolute/path/to/abstractlang_referents/workspace/bin/abstractlang-referents-lsp.js",
  "abstractlang.markdown.enabled": true
}
```

Only file-backed Markdown documents are selected. Their frontmatter associates them with abstract language files; the referents server supplies candidate hover, references, semantic tokens and attributes. The bundled standard server does not implement these Markdown features. Reinstall the rebuilt VSIX when updating the client.

## Markdown preview

The built-in Markdown preview highlights `abstractlang` fences through the extension's Markdown-it plugin and theme-aware stylesheet. It reuses core token roles, needs no association frontmatter, and does not add example judgments to a graph. Reinstall the rebuilt VSIX and refresh an already open preview after updating.
