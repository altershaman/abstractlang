# @abstractlang/core

The library interprets a single string without filesystem access. See the [language specification](../docs/core.md) and [shorthand](../docs/sugar.md).

```js
import {parse, interpret, expand, selectOntology} from '@abstractlang/core';

const doc = parse("engine:test.car::part.whole\npart.whole@structure\nengine>title = 'Engine'");
const graph = interpret(doc);
console.log(graph.resolveReference('engine:test').attributes.title);
console.log(selectOntology(graph, 'structure').length);
console.log(expand(doc).text);
```

- `parse(source)` retains the source and UTF-16 ranges. Pass `{syntax:'core'}` for expanded statements only. `print(doc)` returns the input unchanged.
- `interpret(sourceOrDocument)` returns a taxonomy, three independent selections, raw assignments, effective attributes, diagnostics and collisions. `valid` concerns syntax. Warnings and collisions preserve the recorded claims.
- `expand(sourceOrDocument)` renders canonical statements. On a syntax error, `complete` is false and `text` is null. Use the original document for lossless editing.
- `selectDomain`, `selectTopic` and `selectOntology` take a graph and a name or list of names. See [knowledge structures](../extensions/knowledge-structures/README.md).

The public interfaces are in [src/index.d.ts](src/index.d.ts).
