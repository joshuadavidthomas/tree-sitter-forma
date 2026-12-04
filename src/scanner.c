#include "tree_sitter/parser.h"
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

enum TokenType {
  NEWLINE,
  INDENT,
  DEDENT,
  LINE_BREAK,
  ERROR_SENTINEL,
};

#define MAX_INDENT_DEPTH 64

typedef struct {
  uint16_t indents[MAX_INDENT_DEPTH];
  uint8_t indent_count;
} Scanner;

void *tree_sitter_forma_external_scanner_create(void) {
  Scanner *scanner = (Scanner *)calloc(1, sizeof(Scanner));
  scanner->indents[0] = 0;
  scanner->indent_count = 1;
  return scanner;
}

void tree_sitter_forma_external_scanner_destroy(void *payload) {
  free(payload);
}

unsigned tree_sitter_forma_external_scanner_serialize(void *payload, char *buffer) {
  Scanner *scanner = (Scanner *)payload;
  unsigned size = 0;
  buffer[size++] = (char)scanner->indent_count;
  for (uint8_t i = 0; i < scanner->indent_count; i++) {
    buffer[size++] = (char)(scanner->indents[i] & 0xFF);
    buffer[size++] = (char)((scanner->indents[i] >> 8) & 0xFF);
  }
  return size;
}

void tree_sitter_forma_external_scanner_deserialize(void *payload, const char *buffer, unsigned length) {
  Scanner *scanner = (Scanner *)payload;
  scanner->indents[0] = 0;
  scanner->indent_count = 1;
  if (length == 0) {
    return;
  }
  uint8_t count = (uint8_t)buffer[0];
  if (count == 0) {
    return;
  }
  if (count > MAX_INDENT_DEPTH) {
    count = MAX_INDENT_DEPTH;
  }
  unsigned pos = 1;
  uint8_t loaded = 0;
  for (uint8_t i = 0; i < count && pos + 1 < length; i++) {
    uint16_t low = (uint8_t)buffer[pos++];
    uint16_t high = (uint8_t)buffer[pos++];
    scanner->indents[loaded++] = (uint16_t)(low | (high << 8));
  }
  if (loaded > 0) {
    scanner->indent_count = loaded;
  }
}

static inline void advance(TSLexer *lexer) {
  lexer->advance(lexer, false);
}

static inline void skip(TSLexer *lexer) {
  lexer->advance(lexer, true);
}

bool tree_sitter_forma_external_scanner_scan(
  void *payload,
  TSLexer *lexer,
  const bool *valid_symbols
) {
  Scanner *scanner = (Scanner *)payload;
  bool error_recovery = valid_symbols[ERROR_SENTINEL];
  uint16_t current_indent = scanner->indents[scanner->indent_count - 1];

  // End-of-line NEWLINE token.
  // In error recovery, only emit at an actual line break (not col 0 / EOF).
  if (valid_symbols[NEWLINE] && (!error_recovery || lexer->get_column(lexer) != 0)) {
    while (lexer->lookahead == ' ' || lexer->lookahead == '\t') {
      skip(lexer);
    }
    if (lexer->lookahead == '\r') {
      advance(lexer);
      if (lexer->lookahead == '\n') {
        advance(lexer);
      }
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    if (lexer->lookahead == '\n') {
      advance(lexer);
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    if (lexer->eof(lexer) && !error_recovery) {
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    if (!valid_symbols[INDENT] && !valid_symbols[DEDENT]) {
      return false;
    }
  }

  // INDENT and DEDENT at line boundaries (zero-width tokens).
  if (valid_symbols[INDENT] || valid_symbols[DEDENT]) {
    lexer->mark_end(lexer);

    bool saw_newline = false;
    if (lexer->get_column(lexer) != 0) {
      while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
        skip(lexer);
      }
      if (lexer->lookahead == '\n') {
        saw_newline = true;
        advance(lexer);
      } else if (!lexer->eof(lexer)) {
        return false;
      }
    }

    if (lexer->lookahead == 0xFEFF) {
      skip(lexer);
    }

    uint16_t indent = 0;
    for (;;) {
      if (lexer->lookahead == ' ') {
        indent++;
        if (saw_newline) {
          advance(lexer);
        } else {
          skip(lexer);
        }
      } else if (lexer->lookahead == '\r') {
        if (saw_newline) {
          advance(lexer);
        } else {
          skip(lexer);
        }
      } else if (lexer->lookahead == '\n') {
        saw_newline = true;
        indent = 0;
        advance(lexer);
      } else {
        break;
      }
    }

    // Comment-only lines do not affect indentation.
    bool is_comment = false;
    if (lexer->lookahead == '/') {
      lexer->mark_end(lexer);
      if (saw_newline && valid_symbols[LINE_BREAK] && !error_recovery) {
        advance(lexer);
        if (lexer->lookahead == '/') {
          lexer->result_symbol = LINE_BREAK;
          return true;
        }
      } else {
        skip(lexer);
        if (lexer->lookahead == '/') {
          is_comment = true;
        }
      }
    }

    if (!is_comment) {
      if (lexer->eof(lexer)) {
        indent = 0;
      }

      if (indent > current_indent && valid_symbols[INDENT] && !error_recovery) {
        if (scanner->indent_count < MAX_INDENT_DEPTH) {
          scanner->indents[scanner->indent_count++] = indent;
        }
        if (saw_newline) {
          lexer->mark_end(lexer);
        }
        lexer->result_symbol = INDENT;
        return true;
      }

      if (indent < current_indent && valid_symbols[DEDENT]) {
        if (scanner->indent_count > 1) {
          scanner->indent_count--;
        }
        lexer->result_symbol = DEDENT;
        return true;
      }

      if (saw_newline && valid_symbols[LINE_BREAK] && !error_recovery) {
        lexer->mark_end(lexer);
        lexer->result_symbol = LINE_BREAK;
        return true;
      }
    }

    return false;
  }

  // LINE_BREAK extra skips blank lines / trailing newlines at top level
  // (current_indent == 0) only; Forma values and function calls are strictly
  // single-line (lex.rs), so never skip newlines inside an unclosed `(`.
  if (valid_symbols[LINE_BREAK] && !error_recovery && current_indent == 0) {
    while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
      skip(lexer);
    }
    if (lexer->lookahead == '\n') {
      advance(lexer);
      lexer->mark_end(lexer);
      lexer->result_symbol = LINE_BREAK;
      return true;
    }
  }

  return false;
}
