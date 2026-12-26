(word) @variable
(judgment_operator) @operator
(dot) @operator
(colon) @operator
(marker) @operator
(comment) @comment
(string) @string
(symbol) @punctuation
(line (judgment_operator) . (word) @type)
(line (judgment_operator) . (word) . (dot) . (word) @type)
(line (judgment_operator) . (dot) . (word) @type)
(line (colon) . (word) @namespace)
((line (marker) @sigil . (word) @namespace) (#match? @sigil "^[#@]$"))
((line (marker) @sigil . (word) @property) (#eq? @sigil ">"))
