/**
 * @file Tree-sitter grammar for Exact Forma (.forma)
 * @author Josh Thomas <josh@joshthomas.dev>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: 'forma',

  externals: $ => [
    $._newline,
    $._indent,
    $._dedent,
    $._line_break,
    $._error_sentinel,
  ],

  extras: $ => [
    /[ \t\r\uFEFF]/,
    $.comment,
    $._line_break,
  ],

  word: $ => $.identifier,

  conflicts: $ => [
    [$.value],
  ],

  rules: {
    source_file: $ => seq(
      $.forma_header,
      repeat($._block),
    ),

    forma_header: $ => seq(
      'forma',
      field('name', $.identifier),
      $._newline,
    ),

    _block: $ => choice(
      $.axes_block,
      $.dials_block,
      $.theme_block,
      $.icons_block,
      $.exports_block,
      $.params_block,
      $.component_block,
    ),

    // Axes block

    axes_block: $ => seq(
      'axes',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.axis_declaration),
        $._dedent,
      )),
    ),

    axis_declaration: $ => seq(
      field('name', $._axis_ident),
      '=',
      field('value', $._axis_ident),
      repeat(seq('|', field('value', $._axis_ident))),
      optional($.under_clause),
      $._newline,
    ),

    under_clause: $ => seq(
      'under',
      'scheme',
      '=',
      'dark',
    ),

    _axis_ident: $ => choice(
      $.identifier,
      alias('under', $.identifier),
      alias('scheme', $.identifier),
      alias('dark', $.identifier),
    ),

    // Dials block

    dials_block: $ => seq(
      'dials',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.dial_declaration),
        $._dedent,
      )),
    ),

    dial_declaration: $ => seq(
      field('name', $.identifier),
      ':',
      field('kind', $.kind),
      '=',
      field('value', $.value),
      optional($.range_clause),
      repeat($.metadata_entry),
      $._newline,
    ),

    // Theme & icons blocks

    theme_block: $ => seq(
      'theme',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.token_declaration),
        $._dedent,
      )),
    ),

    icons_block: $ => seq(
      'icons',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.token_declaration),
        $._dedent,
      )),
    ),

    token_declaration: $ => seq(
      field('name', choice($.token_name, $.system_token)),
      optional(seq(':', field('kind', $.kind))),
      '=',
      field('value', $.value),
      repeat($.metadata_entry),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.when_clause),
        $._dedent,
      )),
    ),

    when_clause: $ => seq(
      'when',
      repeat1($.when_condition),
      ':',
      field('value', $.value),
      $._newline,
    ),

    when_condition: $ => seq(
      field('axis', $.identifier),
      '=',
      field('value', $.identifier),
    ),

    // Exports block

    exports_block: $ => seq(
      'exports',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.export_entry),
        $._dedent,
      )),
    ),

    export_entry: $ => seq(
      field('name', choice($.token_name, $.system_token)),
      $._newline,
    ),

    // Top-level params block

    params_block: $ => seq(
      'params',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.param_override),
        $._dedent,
      )),
    ),

    param_override: $ => seq(
      field('name', choice($.qualified_param_name, $.dotted_identifier)),
      '=',
      field('value', $.value),
      repeat($.metadata_entry),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.when_clause),
        $._dedent,
      )),
    ),

    // Component block

    component_block: $ => seq(
      'component',
      field('name', $.identifier),
      $._newline,
      $._indent,
      $.component_params_block,
      $._dedent,
    ),

    component_params_block: $ => seq(
      'params',
      $._newline,
      $._indent,
      repeat1($.param_declaration),
      $._dedent,
    ),

    param_declaration: $ => seq(
      field('name', $.identifier),
      ':',
      field('kind', $.kind),
      '=',
      field('value', $.value),
      optional($.range_clause),
      repeat($.metadata_entry),
      $._newline,
    ),

    // Shared clauses & metadata

    kind: $ => choice(
      'color',
      'length',
      'number',
      'type',
      'family',
      'box-shadow',
      'text-shadow',
      'duration',
      'easing',
      'icon',
      $.identifier,
    ),

    range_clause: $ => seq(
      'in',
      field('min', $._range_bound),
      '..',
      field('max', $._range_bound),
    ),

    _range_bound: $ => choice(
      $.dimension,
      $.number,
    ),

    metadata_entry: $ => seq(
      field('key', $.identifier),
      '=',
      field('value', $._metadata_value),
    ),

    _metadata_value: $ => choice(
      $.string,
      $.dimension,
      $.number,
      $.hex_color,
      $.system_token,
      $.dotted_identifier,
      $.identifier,
    ),

    // CSS-like values

    value: $ => repeat1($._value_item),

    _value_item: $ => choice(
      $.function_call,
      $.string,
      $.hex_color,
      $.system_token,
      $.custom_property,
      $.dimension,
      $.number,
      $.dotted_identifier,
      $.identifier,
      ',',
      '/',
      '+',
      '-',
      '*',
    ),

    function_call: $ => prec(1, seq(
      field('name', choice($.identifier, $.system_token)),
      token.immediate('('),
      repeat($._function_arg),
      ')',
    )),

    parenthesized_value: $ => seq(
      '(',
      repeat($._function_arg),
      ')',
    ),

    _function_arg: $ => choice(
      $.function_call,
      $.parenthesized_value,
      $.url_literal,
      $.string,
      $.hex_color,
      $.system_token,
      $.custom_property,
      $.dimension,
      $.number,
      $.dotted_identifier,
      $.identifier,
      ',',
      '/',
      '+',
      '-',
      '*',
      ':',
    ),

    // Names & lexical tokens

    token_name: $ => choice(
      $.dotted_identifier,
      $.identifier,
    ),

    dotted_identifier: $ => prec.left(seq(
      $.identifier,
      repeat1(seq('.', $.identifier)),
    )),

    qualified_param_name: _ => token(
      /[A-Za-z0-9._\/@-]+#[A-Za-z_][A-Za-z0-9_-]*\.[A-Za-z_][A-Za-z0-9_-]*/,
    ),

    comment: _ => token(seq('//', /[^\r\n]*/)),

    url_literal: _ => token(/[A-Za-z][A-Za-z0-9+.-]*:\/\/[^)\s"']+/),

    hex_color: _ => token(
      /#(?:[0-9A-Fa-f]{8}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{3})/,
    ),

    system_token: _ => token(choice(
      /-exact-[A-Za-z_][A-Za-z0-9_-]*/,
      /-apple-[A-Za-z_][A-Za-z0-9_-]*/,
    )),

    custom_property: _ => token(/--[A-Za-z0-9_-]+/),

    dimension: _ => token(seq(
      optional('-'),
      /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/,
      /[A-Za-z%]+/,
    )),

    number: _ => token(seq(
      optional('-'),
      /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/,
    )),

    string: $ => choice(
      seq(
        '"',
        repeat(choice($.escape_sequence, $.string_content)),
        '"',
      ),
      seq(
        "'",
        repeat(choice($.escape_sequence, $.single_string_content)),
        "'",
      ),
    ),

    string_content: _ => token.immediate(prec(1, /[^"\\\n]+/)),

    single_string_content: _ => token.immediate(prec(1, /[^'\\\n]+/)),

    escape_sequence: _ => token.immediate(seq(
      '\\',
      choice(/[nt"\\`$']/, /[^\r\n]/),
    )),

    identifier: _ => /[A-Za-z_][A-Za-z0-9_-]*/,
  },
});
