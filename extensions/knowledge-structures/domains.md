# Domains

A domain qualifies a concept. In `beam:construction.window:construction::support.opening`, both concepts on the left belong to `construction`. In `beam:physics.window:construction::light.opening`, the beam is a beam of light. The window is the same in both judgments. A judgment can involve several domains.

A domain path is shared across concepts. The concept `beam:construction:roof` participates in both `construction` and its nested domain `construction:roof`. A domain selection includes judgments mentioning a matching concept on either side. Use `selectDomain(graph, [], {outOfDomains:true})` for judgments containing no qualified concept.

`:construction>title = 'Construction'` describes the domain. The [core rules](../../docs/core.md#literal-attribution) explain concept inheritance.
