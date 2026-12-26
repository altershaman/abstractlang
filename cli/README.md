# abstractlang CLI

Run from the repository root with Node.js. Each input is independent. Commands leave files unchanged.

```sh
node cli/bin/abstractlang.js validate examples/houses/houses_walktrough_complete.abstract
node cli/bin/abstractlang.js expand examples/houses/houses_walktrough_complete.abstract
node cli/bin/abstractlang.js inspect --json examples/houses/houses_walktrough_complete.abstract
```

`validate` reports diagnostics and collisions. `expand` turns shorthand into core statements, retaining topic headers, explicit ontology memberships and inline values. `inspect` includes terms, relations, judgments, domains, topics, ontologies and assignments. Read effective attributes from each target's `attributes` and written values from `attributions`. Each ontology exposes `membershipAttributes` keyed by the relation spelling in its `facets` list.

Use `-` for stdin, `--core` to require expanded syntax and `--json` for a single structured response. Exit status 0 means syntactically valid, 1 means syntax errors and 2 means invocation or file errors. Inspect the warnings and collisions even on success.
