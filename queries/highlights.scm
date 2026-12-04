; Comments
(comment) @comment

; Literals
(string) @string
(escape_sequence) @string.escape
(url_literal) @string.special.url
(hex_color) @string.special
(system_token) @constant.builtin
(custom_property) @variable
(number) @number
(dimension) @number

; Block & declaration keywords
[
  "forma"
  "axes"
  "dials"
  "theme"
  "icons"
  "exports"
  "params"
  "component"
] @keyword

[
  "under"
  "in"
] @keyword

(when_clause "when" @keyword.conditional)
(under_clause
  "scheme" @property
  "dark" @constant)

; Declaration names
(forma_header
  name: (identifier) @type)
(component_block
  name: (identifier) @type)

(axis_declaration
  name: (identifier) @property
  value: (identifier) @constant)

(dial_declaration
  name: (identifier) @property)
(param_declaration
  name: (identifier) @property)
(token_declaration
  name: (token_name) @property)
(token_declaration
  name: (system_token) @constant.builtin)
(param_override
  name: (_) @property)
(export_entry
  name: (token_name) @property)
(export_entry
  name: (system_token) @constant.builtin)

; Kinds / types
(kind) @type.builtin
(kind (identifier) @type)

; Metadata & conditions
(metadata_entry
  key: (identifier) @attribute)
(when_condition
  axis: (identifier) @property
  value: (identifier) @constant)

; Functions
(function_call
  name: (identifier) @function.call)
(function_call
  name: (system_token) @function.builtin)

(function_call
  name: (identifier) @function.builtin
  (#any-of? @function.builtin
    "light-dark" "oklch" "oklab" "lch" "lab" "hwb" "color" "color-mix"
    "contrast-color" "calc" "min" "max" "clamp" "rgb" "rgba" "hsl" "hsla"
    "icon" "spring" "cubic-bezier" "steps" "linear" "url" "var"))

; Operators & punctuation
[
  ".."
  "="
  ":"
  "|"
  "+"
  "-"
  "*"
  "/"
] @operator

[
  "("
  ")"
] @punctuation.bracket

[
  ","
  "."
] @punctuation.delimiter
