# Ontologies

An ontology selects abstractions to express an aspect of understanding, often for a specific task. It may span several topics and domains.

```abstractlang
house.address1::building.location::object.spatial
cottage.address2::building.location
bob.house::owner.property

@locations
    object.spatial
owner.property@ownership
```

The only direct member of `locations` is `object.spatial`. Following positive judgments down through `building.location` includes the addresses of both homes. The claim that Bob owns the house belongs to `ownership`. Negations supply no downward paths. A visited relation is traversed once even in a cycle.

A membership can refer to an abstraction before it appears. The interpreter warns if the relation never occurs as an abstraction. Membership alone creates no relation in the taxonomy.

Use `@locations>title = 'Locations'` to describe the ontology. An attribute on a membership describes how that ontology uses one relation.

```abstractlang
roof.building::part.whole
@buildings
    part.whole>mode = 'nest>'
@inventory
    part.whole>mode = 'edge'
```

Origami draws the roof inside the building in `buildings` and connects them with an edge in `inventory`. Both views use the same judgment. The language accepts any scalar attribute here. Applications define its meaning.
