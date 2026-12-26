# Collisions

Judgments can collide within one document, as declarations evolve, or when declarations from several documents are considered together. Contradiction, entanglement and cycles concern the structure of judgments. Detection exposes them without choosing a resolution.

## Orientation and equivalence

Endpoint order determines correspondence within a judgment, but neither simultaneous orientation is privileged:

```abstractlang
a.b::c.d
b.a::d.c
```

These express the same judgment. Both preserve the correspondences `a` with `c` and `b` with `d`. The same rule applies to negation:

```abstractlang
a.b!c.d
b.a!d.c
```

Reversing only one side generally changes the correspondence:

```abstractlang
a.b::c.d
b.a::c.d
```

The first aligns `a` with `c`; the second aligns `b` with `c`. Exchanging the concrete and abstract sides also generally changes the judgment's meaning. Equivalent spellings can be recognized while preserving every authored occurrence and its provenance.

## Contradiction

A **formal contradiction** consists of positive and negative assertions of the same contextual judgment:

```abstractlang
a.b::c.d
b.a!d.c
```

The same concepts have the same correspondence with opposite polarity. A positive abstraction path may also conflict with an explicit negation. Changing the topic leaves this comparison intact. Changing a domain changes the concept being compared.

## Entanglement

An **entanglement** occurs when positive judgments assert crossed correspondences between the same concrete contextual terms and the same abstraction endpoints:

```abstractlang
a.b::c.d
a.b::d.c
```

The first aligns `a` with `c` and `b` with `d`; the second aligns `a` with `d` and `b` with `c`. The context is shared, so each repeated word denotes the same concept. Cases that reduce to equivalent judgments because an endpoint is repeated are repetitions, not entanglements.

Indirect abstraction paths can also expose opposing correspondences. Detecting them adds no transitive judgments to the document.

## Cycles

A cycle occurs when following positive abstraction judgments returns to the same relation:

```abstractlang
a.b::c.d
c.d::a.b
```

All judgments on cyclic paths are reported, including overlapping cycles and direct self-loops. Judgments that only lead into or out of a cycle are not cyclic. Negations do not supply abstraction-path edges. Reversing a relation's endpoints preserves its graph node, so crossed correspondence can produce both a cycle and an entanglement; the findings are independent.

Each participating statement receives a warning with related source locations. A finding leaves the source intact.

## Practical guidance

For a contradiction, decide which claim should survive in the intended interpretation. For an entanglement, check the correspondence and whether a shared spelling refers to two concepts that need different domains. For a cycle, follow each abstraction step and examine whether it adds a meaningful level of abstraction.

A valid document can describe a poorly formed taxonomy. Applications decide which findings require correction. Cross-document identity and the comparison of referents belong to composition.
