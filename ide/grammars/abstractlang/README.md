# abstractlang visual grammar

This Tree-sitter grammar supplies native Zed Markdown preview coloring. It accepts fragments and classifies words, operators, comments and strings; it does not validate judgments or implement concept identity. Core and service remain the language implementation. The editor uses semantic tokens for richer roles.

Generated ABI-14 C sources are retained so dev-extension users do not need the grammar generator. Packaging prepares a local grammar source snapshot for Zed's dev builder; no commit is made to the main repository.
