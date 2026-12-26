# A single document

An `.abstract` document records judgments and the declarations that organize and describe them. Open the [vehicle example](../examples/vehicle.abstract) to try the language without any external data.

The standard parser, CLI and language server interpret each document independently. Opening a second file leaves the first file's concepts, attributes and diagnostics unchanged. Expanding shorthand preserves topic membership, ontology selections and scalar values.

## What belongs elsewhere

Composition brings knowledge containers and referents together. A composition can record where to find sources, how to resolve identity across sources and how external content maps to knowledge elements. These operations are outside the single-file language. This specification defines no composition file format.

A viewer can supply default notation and temporary facet modes. Saved graphical notation and ontology presentation settings belong to referents. The standard tools assign no rendering behavior to any attribute.

## Updating an earlier document

| Earlier use | Current use |
|---|---|
| A `#` header grouped judgments by domain | The header now marks a topic. Qualify individual concepts with `:domain` when their identities differ. |
| An asterisk selected an ontology | Use `part.whole@structure` or an indented `@structure` block. |
| Contextual references, identity or detachment | Choose explicit domain paths for distinct local concepts. Decide cross-source identity in composition. |
| Embedded JSON5, acquisition paths and viewer settings | Keep those details separately. |
| Inline values | Write `engine>title = 'Engine'`. |

The tools read the source as supplied. They do not automatically migrate files, infer domain paths or discard presentation settings on disk.
