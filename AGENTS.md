# Agents

Rules for editing `tree-sitter-forma` (`.forma` files; `.contract` lives in [`tree-sitter-contract`](https://github.com/joshuadavidthomas/tree-sitter-contract)).

**Upstream sync**: when syncing with `expo/exact` or diagnosing a parse error on a `.forma` file, read [`.agents/sync.md`](./.agents/sync.md).

## Invariants

- **Commit generated `src/` files**: every change to `grammar.js` must be followed by `npx tree-sitter generate` and committed with the updated `src/parser.c`, `src/grammar.json`, and `src/node-types.json`. `nvim-treesitter` and Helix compile `src/` directly.
- **Scanner enum parity**: the `TokenType` enum in `src/scanner.c` must match `externals` in `grammar.js` in exact order.
- **Generic token and condition rules**: parse token names, kinds, axes, `when` conditions, and function calls structurally so new upstream token kinds, axis values, and functions parse without grammar edits. Keep built-in function name lists strictly in `queries/highlights.scm`.

## Verification

A grammar or query change is done only when every check passes:

1. `npx tree-sitter generate` exits 0.
2. `npx tree-sitter test` passes every corpus test, including a minimal regression test in `test/corpus/forma.txt` for each added syntax construct or fixed bug.
3. `npx tree-sitter query queries/highlights.scm <sample.forma>` compiles with zero query errors.
