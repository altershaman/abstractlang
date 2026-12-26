# abstract language syntactic sugar

This document defines optional shorthand for [the core language](core.md). Shorthand expands to core expressions. Its meaning is defined entirely by those expanded expressions.

## Shared abstraction term

When an abstraction uses the same word in both endpoint positions, it may be written once after a leading dot:

```abstractlang
bob.alice::.neighbor
```

This expands to:

```abstractlang
bob.alice::neighbor.neighbor
```

The abstraction word is required. The incomplete expression `bob.alice::.` is invalid.

## Ontology blocks

```abstractlang
@composition
    part.whole
    component.system
```

This expands to two memberships.

```abstractlang
part.whole@composition
component.system@composition
```

The block contains one or more relations. Dedenting ends it. No separate ontology declaration is required.

A row can declare a membership and assign one attribute to it.

```abstractlang
@buildings
    part.whole>mode = 'nest>'
    subclass.class
```

This expands to three statements.

```abstractlang
part.whole@buildings
part.whole@buildings>mode = 'nest>'
subclass.class@buildings
```

Write additional attributes on separate lines using the full membership target. Outside the block, `part.whole>mode` targets the relation itself.

## Chains and indentation

Indentation groups expressions for expansion. The grouping itself adds no meaning to the resulting judgments.

Use spaces or tabs consistently. Siblings align, children are indented beyond their parent, and dedents return to an existing level. The examples use four spaces; the width is not prescribed.

### Abstraction chains

An inline chain states adjacent judgments:

```abstractlang
a.b::c.d::e.f
```

The indented form is:

```abstractlang
a.b
    ::c.d
        ::e.f
```

Both expand to:

```abstractlang
a.b::c.d
c.d::e.f
```

Neither form adds `a.b::e.f` as an asserted judgment.

### Several abstractions of one relationship

Sibling continuations share their parent's concrete expression:

```abstractlang
a.b
    ::c.d
    ::e.f
```

Alternatively, a trailing `::` supplies the concrete expression to each child:

```abstractlang
a.b::
    c.d
    e.f
```

Both expand to:

```abstractlang
a.b::c.d
a.b::e.f
```

A deeper continuation uses its immediate parent, not every preceding expression. Branches therefore state only the judgments explicitly supplied by their layout.

### Several concretizations of one abstraction

Consecutive unfinished relation expressions at one indentation level can share an abstraction. A leading `::` indented beneath the last expression completes the group:

```abstractlang
a.b
c.d
    ::e.f
```

This expands to:

```abstractlang
a.b::e.f
c.d::e.f
```

A blank line, a completed statement or the end of the enclosing block ends the pending group. Every unfinished expression must receive a continuation; it is not a standalone core statement. A continuation cannot reach across a blank line.

### Shared first term

A header ending in a dot supplies the first term of each child's concrete relation expression:

```abstractlang
building.
    roof::whole.part
    walls::whole.part
```

The equivalent leading-dot form is:

```abstractlang
building
    .roof::whole.part
    .walls::whole.part
```

Both expand to:

```abstractlang
building.roof::whole.part
building.walls::whole.part
```

The header supplies only the first endpoint of each child's concrete relation. A domain path on that endpoint is repeated as written.

### Several shared first terms

Consecutive bare word headers can share leading-dot children. Indent the children beneath the last header:

```abstractlang
detachment
coincidence
identity
    .contexts::part.whole
```

This expands to:

```abstractlang
detachment.contexts::part.whole
coincidence.contexts::part.whole
identity.contexts::part.whole
```

Each header supplies the first term of each child's concrete relation expression. The children may have different abstractions. As with shared abstraction continuations, a blank line or a completed statement ends the pending group. Only bare words participate in this header group; an unfinished complete relation expression is not a shared first term.

### Limits

Every unfinished expression must expand to complete statements. A bare `!` cannot open a block. Negation connects exactly two relation expressions. Topic headers, standalone attributions and ontology declarations belong at the top level and end pending groups.
