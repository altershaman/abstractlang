# Topics

A topic groups judgments in the source. A header applies until the next header. Repeat a header to resume that topic.

```abstractlang
#spatial
house.address::building.address

#spatial.ownership
bob.house::owner.property

#construction
roof.building::part.whole
```

A dot places a topic inside another topic. Selecting `spatial` includes the address and ownership judgments. Selecting `spatial.ownership` includes only the ownership judgment. The header `#construction` starts a separate top-level topic. Write `#spatial.construction` to place it under `spatial`.

Each header gives the full path. A child can appear before its parent or without a separate parent header. Selection includes negations and follows no abstraction paths. Selecting a parent and a child together returns each written judgment once.

Use `selectTopic(graph, 'spatial')` for the whole branch and `selectTopic(graph, [], {outOfTopics:true})` for judgments before the first header. An assignment such as `#spatial>title = 'Location'` describes the topic without opening it.
