# Knowledge structures

The [single-file language](../../docs/core.md) offers three independent ways to examine a taxonomy.

| Question | Selection | JavaScript API |
|---|---|---|
| Which judgments mention concepts in a given domain? | [Domain](domains.md) | `selectDomain(graph, 'manufacturing')` |
| Which judgments did the author group together? | [Topic](topics.md) | `selectTopic(graph, 'production')` |
| Which relationships realize a given abstraction? | [Ontology](ontology.md) | `selectOntology(graph, 'structure')` |

Pass an array for a union of selections. Each function returns judgments in document order. See the [vehicle example](../../examples/vehicle.abstract).
