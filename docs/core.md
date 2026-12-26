# abstract language core: syntax and semantics

This document defines the syntax and semantics of abstractlang 1.0.0. Each `.abstract` file is interpreted independently. Opening another file leaves the first file’s concepts, judgments and attributes unchanged.

The [Willow Lane walkthrough](../examples/houses/houses_walkthrough.md) introduces judgments, topics and ontologies. Its [completed file](../examples/houses/houses_walkthrough_complete.abstract) shows how they work together.

## Judgment, relationship and term

A **judgment** asserts that the relationship on its right is, or is not, an [abstraction](abstraction.md) of the relationship on its left.

```abstractlang
// Three judgments
roof.building::part.whole
house.address1::building.location
building.location::object.spatial
```

> An **abstract language document** records **knowledge claims** as judgments, together with the declarations that organize and describe them.

Each side of a judgment is a **relation expression** with two terms joined by a dot. In the first judgment, `roof.building` is on the left and `part.whole` is on the right. Notice how `building.location` appears on the right in the second judgment and on the left in the third. Outside a judgment, a relation expression states only that its terms are related. It asserts no abstraction and has no privileged orientation.

`roof`, `building` and `address1` are **words**. A **term** is an occurrence of a concept name in a judgment.

> A **concept** has a name, such as `roof`. A domain can qualify the name, as in `roof:construction`. Within one document, occurrences of the same complete name denote the same concept. A different domain path identifies a distinct concept.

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

Interpreting all judgments in one document yields a **taxonomy**, a graph of relations. An affirmative judgment connects a concretization to an abstraction. A negation records a claim about that correspondence and supplies no positive path. A taxonomy can contain cycles or conflicting claims. These findings leave the recorded judgments intact.

## Domains, topics and ontologies

A **domain** qualifies a concept. In a house, a wooden beam supports the roof and a beam of sunlight passes through a window. The names `beam:construction` and `beam:physics` distinguish these two concepts. A colon extends the domain path. In `beam:construction:roof`, the domain `construction:roof` belongs to `construction`. Selecting a domain includes judgments that mention a concept in that domain or any of its subdomains, on either side of the judgment.

A **topic** groups authored judgments. A header such as `#houses` applies until the next header or the end of the document. A dot marks a subtopic. Selecting `#houses` includes judgments under `#houses.sunlight`. Repeating a header returns to the same topic. A subtopic can appear before its parent or without a separate parent header. Judgments before the first header have no topic. A topic includes both affirmative and negating judgments. Topic membership leaves concept identity unchanged.

An **ontology** selects abstractions by name and includes the judgments reached by following their positive concretization paths. Write `relation@ontology` for each membership. Repeated memberships contribute once. Membership never asserts a judgment. A facet can be selected before its first use as an abstraction. Following a facet through the taxonomy includes indirect concretizations, stops at visited relations and follows only affirmative judgments.

```abstractlang
#houses
beam:construction.building::part.whole
window:construction.building::part.whole

#houses.sunlight
beam:physics.window:construction::light.opening

part.whole@buildings
```

The `construction` domain appears in all three judgments. The `buildings` ontology selects the first two through `part.whole`. The third judgment relates two concepts from different domains. It shares `window:construction` with the second judgment. Selecting `#houses` includes all three judgments. Selecting `#houses.sunlight` includes only the last one.

Selecting several domains or several topics combines their judgments. In Origami, **out of domains** selects judgments with no qualified concepts and **out of topics** selects judgments before the first topic header.

## Literal attribution

An attribution supplies a named value to a concept, relation, domain, topic, ontology or ontology membership. Only judgments contribute relations to the taxonomy.

```abstractlang
#houses
beam:construction.building::part.whole
part.whole@buildings

beam>title = 'Beam'
beam:construction>length = 4
beam:construction>painted = false
part.whole>title = 'Composition'
:construction>title = 'Construction'
#houses>title = 'Houses on Willow Lane'
@buildings>title = 'Buildings'
part.whole@buildings>mode = 'nest>'
```

An attribute on `part.whole@buildings` describes the use of `part.whole` in that ontology. Origami interprets `nest>` here by drawing parts inside their whole. Applications decide how to present these values. Other ontologies can give the same relation different values. The assignment can precede or follow the membership declaration. It does not declare membership by itself. The [ontology block shorthand](sugar.md#ontology-blocks) combines both in one line.

A concept inherits attributes from shorter prefixes of its name. Here `beam:construction` inherits the title `Beam` from `beam`. For each attribute the most specific value wins. An attribute on `:construction` describes the domain itself. It does not become an attribute of every concept in that domain. A relation and its reversal share attributes. An attribution on a topic leaves the current topic unchanged.

An unknown target or a repeated assignment on the same target raises a warning. The first value applies when an assignment is repeated. A prefix can supply inherited values even if it has no separate occurrence in a judgment.

Values are single-line strings in single or double quotes, finite decimal numbers or the booleans `true` and `false`. Strings support JSON escapes and an escaped single quote inside single quotes. Numbers follow JSON number syntax. Attribute names are ordinary words.

## Repeated abstraction terms

An abstraction may use the same word in both endpoint positions.

```abstractlang
bob.alice::neighbor.neighbor
```

Both Bob and Alice correspond to `neighbor`. They remain distinct people.

```abstractlang
bob.alice::friend.friend
```

This judgment makes a separate claim about the same people. The language does not infer friendship from being neighbors. See the [shorthand for repeated abstraction terms](sugar.md#shared-abstraction-term).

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
target      = concept | relation | ":", domain | topic | ontology | membership ;
literal     = string | number | "true" | "false" ;
comment     = "//", { ? any character except a line ending ? } ;
end_of_line = "\n" | "\r\n" ;
```

A core statement occupies one physical line. Spaces and tabs may surround operators. Keep names, domain paths, attribution targets and `::` intact. A comment starts with `//` outside a string. The characters `*`, `?`, `&` and `|` are reserved for future queries. They can appear in strings and comments.

[Shorthand](sugar.md) covers chains, indentation and ontology blocks.
