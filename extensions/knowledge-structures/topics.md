# Topics

A topic names a group of authored judgments. Repeating a topic header resumes that group. A dotted name such as `#cars.motors` is a single topic name. Each expanded judgment has the topic active at its source. Selecting a topic includes its negations and follows no abstraction paths.

Use `selectTopic(graph, [], {outOfTopics:true})` for judgments before the first header. An assignment such as `#production>title = 'Production'` describes the topic without opening it.
