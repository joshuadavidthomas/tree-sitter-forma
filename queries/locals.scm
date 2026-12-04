; Scopes
[
  (source_file)
  (component_block)
] @local.scope

; Definitions
(forma_header
  name: (identifier) @local.definition)
(component_block
  name: (identifier) @local.definition)
(axis_declaration
  name: (identifier) @local.definition)
(dial_declaration
  name: (identifier) @local.definition)
(param_declaration
  name: (identifier) @local.definition)
(token_declaration
  name: (token_name) @local.definition)

; References
(value (identifier) @local.reference)
(value (dotted_identifier) @local.reference)
(when_condition
  axis: (identifier) @local.reference)
