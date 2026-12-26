# abstract language

*Abstractlang is a language for humans and AI to express, examine and develop understanding together. It records knowledge claims through judgments about relationships and their abstractions. [More reasoning...](docs/why.md)*

```abstractlang
// Affirmative judgments
roof.building::part.whole          // part.whole is an abstraction of roof.building.
house.address1::building.location  // The address tells us where the house is.
building.location::object.spatial  // building.location is itself a concretization.

// Negating judgment
house.address1!part.whole          // The address is not a physical part of the house.
```

These two types of expression could capture what we know and how we know it.

## Try abstractlang

[Two homes on Willow Lane](examples/houses/houses_walkthrough.md) takes you from three judgments about a building to two views of the same homes. One shows how the buildings are put together. The other shows who owns each home and where it is.

1. Download [Origami 1.0.0](origami_1.0.0.html) and the [start file](examples/houses/houses_walkthrough_start.abstract). On GitHub, use **Download raw file** for each.
2. Open `origami_1.0.0.html` in your browser. Click **Open** and select the start file.
3. Follow the [walkthrough](examples/houses/houses_walkthrough.md), or open the [completed example](examples/houses/houses_walkthrough_complete.abstract) and switch between **buildings** and **ownership**.

## Language documentation

- [Why abstractlang?](docs/why.md) explores how humans and AI can express and examine their understanding together.
- [Concretization and abstraction](docs/abstraction.md) explains what a judgment claims about two relationships.
- [Core language](docs/core.md) defines the syntax and meaning of abstractlang, including domains and nested topics.
- [Shorthand](docs/sugar.md) covers chains, indentation and ontology blocks.
- [Collisions](docs/collisions.md) explains contradictions, entanglements and cycles.

## About Origami

Origami 1.0.0 includes abstractlang 1.0.0. It runs offline in a modern desktop browser with JavaScript enabled. No installation or server is required.

Use **Save** to keep your changes. If your browser downloads a new copy, continue with that file. After editing a file in a text editor, click **Refresh** in Origami to read it again.

## License

[MIT](LICENSE)
