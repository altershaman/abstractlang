# A single document

An `.abstract` document records judgments and the declarations that organize and describe them. Open the [houses example](../examples/houses/houses_walktrough_complete.abstract) to try the language without any external data.

The standard parser, CLI and language server interpret each document independently. Opening a second file leaves the first file's concepts, attributes and diagnostics unchanged. Expanding shorthand preserves topic membership, ontology selections and scalar values.

## What belongs elsewhere

Composition brings knowledge containers and referents together. A composition can record where to find sources, how to resolve identity across sources and how external content maps to knowledge elements. These operations are outside the single-file language. This specification defines no composition file format.

A viewer can interpret a scalar attribute on an ontology membership. For example, Origami reads `part.whole@buildings>mode = 'nest>'` as a request to nest parts inside their whole. The language assigns no rendering behavior to attributes. Custom graphical notation and layout belong to referents.

## Updating an earlier document

| Earlier use | Current use |
|---|---|
| A `#` header grouped judgments by domain | The header now marks a topic. Qualify individual concepts with `:domain` when their identities differ. |
| An asterisk selected an ontology | Use `part.whole@buildings` or an indented `@buildings` block. |
| Contextual references, identity or detachment | Choose explicit domain paths for distinct local concepts. Decide cross-source identity in composition. |
| Embedded JSON5, acquisition paths and viewer settings | Keep those details separately. |
| Inline values | Write `address1>title = '120 Willow Lane'`. |

The tools read the source as supplied. They do not automatically migrate files, infer domain paths or discard presentation settings on disk.
