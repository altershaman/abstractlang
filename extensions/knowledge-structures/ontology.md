# Ontologies

An ontology selects abstractions to express an aspect of understanding, often for a specific task. It may span several topics and domains.

```abstractlang
bolt.engine::part.whole::element.system
engine.car::part.whole
driver.car::operator.machine

@structure
    element.system
operator.machine@operation
```

The only direct member of `structure` is `element.system`. Following positive judgments down through `part.whole` includes the bolt and engine claims. The operation claim belongs to `operation`. Negations supply no downward paths. A visited relation is traversed once even in a cycle.

A membership can refer to an abstraction before it appears. The interpreter warns if the relation never occurs as an abstraction. Membership alone creates no relation in the taxonomy.

Use `@structure>title = 'Structure'` to describe the ontology. Display modes and graphical notation belong to referents.
