# Syncing with upstream `expo/exact`

The tracked Exact commit SHA lives in [`.exact-rev`](../.exact-rev) (full 40-char SHA, single source of truth).

## Authoritative upstream files

- `forma/src/lex.rs` — tokens and literals
- `forma/src/syntax.rs` — top-level blocks, tokens, axes, `when` conditions, expressions
- `forma/src/component.rs` — `component` blocks and param overrides
- `editors/vscode/syntaxes/exact-forma.tmLanguage.json` — built-in function names for `queries/highlights.scm`

## Steps

1. **Inspect upstream syntax commits** since `$(cat .exact-rev)`:
   ```sh
   # Via GitHub CLI
   GH_PAGER=cat gh api "repos/expo/exact/commits?path=forma/src&per_page=20" \
     --jq '.[] | "\(.commit.author.date[:10]) \(.sha[:8]) \(.commit.message | split("\n")[0])"'

   # Or against a local checkout
   git -C /path/to/exact log --oneline "$(cat .exact-rev)"..HEAD -- \
     forma/src/lex.rs \
     forma/src/syntax.rs \
     forma/src/component.rs
   ```
   Done when every commit affecting lexing or parsing is accounted for.

2. **Sweep upstream `.forma` files** against a current checkout of `expo/exact`:
   ```sh
   find /path/to/exact -name '*.forma' -not -path '*/node_modules/*' \
     -exec npx tree-sitter parse --quiet {} +
   ```
   Triage every failing file against `expo/exact` into either a valid syntax addition or an intentional refusal fixture; skip refusal fixtures.

3. **Implement updates**: update `grammar.js` (and `src/scanner.c` if external tokens change), add minimal regression tests to `test/corpus/forma.txt`, and update `queries/*.scm` for any new node types or keywords.

4. **Verify and record**:
   - Pass every check in [`AGENTS.md`](../AGENTS.md#verification).
   - Re-run the step 2 sweep until every valid upstream `.forma` file parses with zero errors.
   - Update [`.exact-rev`](../.exact-rev) and the commit permalinks in [`README.md`](../README.md) to the synced full 40-char SHA.
