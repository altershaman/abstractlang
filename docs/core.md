# abstract language core: syntax and semantics

This document defines the minimal language. It specifies what it expresses, independently of conventions for composing consistent documents and independently of applications or implementations.

## Judgment, relationship and term

A **judgment** asserts that the relationship on its right is, or is not, an [abstraction](abstraction.md) of the relationship on its left.

```abstractlang
// Three judgments
engine.car::part.whole
wheels.car::part.whole
driver.car::operator.machine
```

A set of judgments records **knowledge claims**. These judgments can be written and kept in an **abstract language document** (see [document.md](document.md)).


A judgment has two sides, each written as a relation expression: two related terms joined by a dot. In the examples, `engine.car`, `wheels.car` and `driver.car` occupy the left side; `part.whole` and `operator.machine` occupy the right. Outside a judgment, a relation expression states only that its terms are related; it asserts no abstraction and has no privileged orientation.

`engine`, `car`, `part`, `whole`, `wheels` and `driver` are **words** — written symbols. A **term** is an occurrence of a concept name in a judgment.

A **concept** has a name, such as `engine`. A domain can qualify the name, as in `engine:manufacturing`. Within one document, occurrences of the same complete name denote the same concept. A different domain path identifies a distinct concept.

*How concepts are represented or stored, and how references are resolved computationally, are matters of implementation outside the language specification.*

### Correspondence

In `a.b::c.d`, the left relation expression occupies the **concrete** side, and the right relation expression occupies the **abstract** side. These sides are relative to this judgment. Neither role is an intrinsic property of a term or relation expression. The written order of the endpoints determines their correspondence with the endpoints on the other side.

Written positions establish the correspondence:

| Concrete endpoint | Abstract endpoint |
|---|---|
| `a` | `c` |
| `b` | `d` |

The assertion concerns the relationship as a whole. It does not decompose into two independent assertions about the individual endpoints.

### Polarity

`a.b::c.d` asserts concretization under the correspondence.

`a.b!c.d` asserts that this concretization does not hold. Negation is a statement of NOT. It is neither absence of an assertion, deletion of an assertion, nor rejection of another author's assertion. It requires no previously recorded positive judgment.

Under the same interpretation and correspondence, the positive and negative forms are opposing assertions. Both are syntactically well formed. A composition policy determines how opposing assertions are reported, accepted or resolved.

### Collisions

Reversal equivalence and the structures it helps distinguish are described in [collisions.md](collisions.md).

## Taxonomy

Interpreting all judgments in one document yields a **taxonomy**, a graph of relations. An affirmative judgment connects a concretization to an abstraction. A negation records a claim about that correspondence and supplies no positive path. A taxonomy can contain cycles or conflicting claims. The standard tools report these findings and retain the judgments.

## Domains, topics and ontologies

A **domain** qualifies a concept. Several concepts can share a domain, and a judgment can relate concepts across domains. A colon extends the domain path. In `engine:manufacturing:prototype`, the domain `manufacturing:prototype` belongs to `manufacturing`.

A **topic** groups authored judgments. A header such as `#production` applies until the next header or the end of the document. Repeating the header returns to the same topic. Earlier judgments with no header have no topic. Topic membership leaves concept identity unchanged.

An **ontology** selects abstractions by name and includes the judgments reached by following their positive concretization paths. Write `relation@ontology` for each membership. Repeated memberships contribute once. Membership never asserts a judgment.

```abstractlang
#production
engine:manufacturing.car:manufacturing::part.whole
wheel.car:manufacturing::part.whole
#maintenance
engine:manufacturing.engine:maintenance::product.subject

part.whole@structure
```

The `manufacturing` domain appears in all three judgments. The first two share a topic and belong to `structure`. The last judgment involves two domains. See [knowledge structures](../extensions/knowledge-structures/README.md) for selections.

## Literal attribution

An attribution supplies a named value to a concept, relation, domain, topic or ontology. Only judgments contribute relations to the taxonomy.

```abstractlang
#production
engine:manufacturing.car::part.whole
part.whole@structure

engine>title = 'Engine'
engine:manufacturing>cost = 1200
engine:manufacturing>approved = false
part.whole>title = 'Composition'
:manufacturing>title = 'Manufacturing'
#production>title = 'Vehicle production'
@structure>title = 'Vehicle structure'
```

A concept inherits attributes from shorter prefixes of its name. For each attribute the most specific value wins. An attribute on `:manufacturing` describes the domain itself. It does not become an attribute of every concept in that domain. A relation and its reversal share attributes. An attribution on a topic leaves the current topic unchanged.

The standard tools warn about an unknown target or a repeated assignment on the same target. They retain all assignments for inspection and use the first value for repeats. A prefix can supply inherited values even if it has no separate occurrence in a judgment.

Values are single-line strings in single or double quotes, finite decimal numbers or the booleans `true` and `false`. Strings support JSON escapes and an escaped single quote inside single quotes. Numbers follow JSON number syntax. Attribute names are ordinary words. Applications decide how to use them.

## Repeated abstraction terms

An abstraction may use the same word in both endpoint positions:

```abstractlang
bob.rob::brother.brother
```

Both concrete endpoints correspond to the abstract term `brother`. This does not require `bob` and `rob` to denote the same concept.

```abstractlang
bob.rob::sibling.sibling
```

This uses another context. The language does not infer a relationship between `brother.brother` and `sibling.sibling` from their word meanings. The shorthand for repeated abstraction terms is defined in [sugar.md](sugar.md), separately from the core syntax.

## Syntax

Words contain Unicode letters, numbers, underscores, hyphens and combining marks. A combining mark cannot begin a word. Spelling is case-sensitive and no normalization is implied.

```ebnf
document    = { line, end_of_line }, [ line ] ;
line        = [ statement ], [ comment ] ;
statement   = judgment | topic | membership | attribution ;
judgment    = relation, ( "::" | "!" ), relation ;
relation    = concept, ".", concept ;
concept     = word, [ ":", domain ] ;
domain      = word, { ":", word } ;
topic       = "#", word, { ".", word } ;
ontology    = "@", word ;
membership  = relation, ontology ;
attribution = target, ">", word, "=", literal ;
target      = concept | relation | ":", domain | topic | ontology ;
literal     = string | number | "true" | "false" ;
comment     = "//", { ? any character except a line ending ? } ;
end_of_line = "\n" | "\r\n" ;
```

A core statement occupies one physical line. Spaces and tabs may surround operators. Keep names, domain paths, attribution targets and `::` intact. A comment starts with `//` outside a string. The characters `*`, `?`, `&` and `|` are reserved for future queries. They can appear in strings and comments.

[Shorthand](sugar.md) covers chains, indentation and ontology blocks. [Document boundaries](document.md) explain what belongs outside the single-file language.
