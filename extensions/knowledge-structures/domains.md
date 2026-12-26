# Domains

A domain qualifies a concept. In `engine:factory.car:factory::part.whole`, both concepts on the left belong to `factory`. In `engine:factory.engine:repair::product.subject`, the endpoints have different identities. A judgment can involve any number of domains.

A domain path is shared across concepts. The concept `engine:factory:test` participates in both `factory` and its nested domain `factory:test`. The selection includes judgments mentioning a matching concept on either side. Use `selectDomain(graph, [], {outOfDomains:true})` for judgments containing no qualified concept.

`:factory>title = 'Factory'` describes the domain. The [core rules](../../docs/core.md#literal-attribution) explain concept inheritance.
