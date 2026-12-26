# Standard server protocol

The server speaks LSP over stdio with UTF-16 positions and incremental document synchronization. Use language ID `abstractlang` for .abstract documents. Open Markdown buffers receive fenced-example coloring.

The standard methods include hover, definition, references, document highlights, completion, full semantic tokens and published diagnostics. Each change replaces the document's findings. Syntax errors use severity 1. Taxonomy collisions, unknown attribution targets, repeated values and unknown ontology members use severity 2.

## Read-only requests

| Method | Parameters | Result |
|---|---|---|
| `abstractlang/graph` | `{uri}` | Single-document interpretation including selections, effective attributes, raw assignments and collisions |
| `abstractlang/hierarchy` | `{uri,position}` | Neighborhood of the concept or relation at an LSP position |
| `abstractlang/preview` | `{uri}` | Source, occurrences, attributes, diagnostics, available documents and a version identifier |

These requests do not modify files. The server advertises no identity actions, synonym lenses or detachment hints.
