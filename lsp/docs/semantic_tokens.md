# Semantic tokens

A `term` may have the `concretization`, `abstraction` or `rootAbstraction` modifiers. A chain's middle term can play both roles. Positive terminal abstractions receive the root modifier. The `reference` modifier is reserved for host integrations.

The server distinguishes `dot`, `colon`, `doubleColon` and `bang`. Other markers use `operator`. Names of domains, topics and ontologies use `namespace`. Attribute keys use `property`. Values use `string`, `number` or `keyword`. A `comment` spans the rest of its line. Quoted text containing `//` stays a string.

Markdown examples receive standard LSP categories for agreement with the editor's Markdown grammar.
