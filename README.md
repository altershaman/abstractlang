# abstract language

*Abstractlang is a language for humans and AI to express, examine and develop their understanding together. It records knowledge claims through judgments about relationships and their abstractions. [Why abstractlang?](docs/why.md)*

```abstractlang
// Affirmative judgments
roof.building::part.whole          // part.whole is an abstraction of roof.building.
house.address1::building.location  // The address tells us where the house is.
building.location::object.spatial  // building.location is itself a concretization.

// Negating judgment
address1.house!part.whole          // The address is not a physical part of the house.
```

Affirmative and negating judgments could capture what we know and how we know it.

## Try abstractlang

Start with [The bicycle shop and the repair company](examples/bicycles/bicycles_walkthrough.md). Find out when swapping roles is a mistake and when both claims are true. Open the [completed example](examples/bicycles/bicycles_complete.abstract) in Origami to explore the companies’ business relationships and corporate structure.

## Language documentation

The walkthrough introduces a few of the language’s features. Other features are still in development. See the [core language specification](docs/core.md) for the syntax and semantics of abstractlang 1.0.0.

## About Origami

[Origami 1.0.0](tools/origami/origami_1.0.0.html) includes abstractlang 1.0.0. It runs offline in a modern desktop browser with JavaScript enabled. No installation or server is required.

Use **Save** to keep your changes. If your browser downloads a new copy, continue with that file. After editing a file in a text editor, click **Refresh** in Origami to read it again.

## Ecosystem

Abstractlang is at the core of a planned ecosystem of tools, agents and helpers. The [draft ecosystem overview](ecosystem.md) describes what’s in development and what’s planned.

## License

[MIT](LICENSE)
