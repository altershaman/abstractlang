# @abstractlang/service

The service builds on [core](../core/README.md). It analyzes the supplied snapshots independently. Editors and other hosts replace the snapshots after edits.

```js
import {createLanguageService} from '@abstractlang/service';
const uri = 'memory:/example.abstract';
const service = createLanguageService(new Map([[uri, "a:x.b::part.whole\na>title = 'Item'"]]));
const item = service.at(uri, 0);
console.log(service.hover(item));
```

Use `graphFor`, `diagnostics`, `locations`, `highlights`, `hierarchy` and `completions` for queries. Cursor positions use UTF-16 offsets or zero-based line and character pairs. The browser entry point is `@abstractlang/service/analysis`.

[Markdown support](docs/markdown.md) highlights fenced examples. The standard service reads no external referents.
