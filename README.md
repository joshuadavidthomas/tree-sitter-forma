# tree-sitter-forma

[Exact Forma](https://github.com/expo/exact) grammar for [tree-sitter](https://tree-sitter.github.io/tree-sitter/). Tracks Exact commit [`a261a838`](https://github.com/expo/exact/tree/a261a8380ee14b7f8de813e7f90af4f35d8af228).

For Exact's `.contract` app files, see [tree-sitter-contract](https://github.com/joshuadavidthomas/tree-sitter-contract).

## Usage

### Neovim

Configure the `.forma` filetype (see [`exact-contract.lua`](https://github.com/expo/exact/blob/main/editors/neovim/exact-contract.lua)), register the grammar with `nvim-treesitter` (`main` branch), and start highlighting on the `exact-forma` filetype:

```lua
vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    require("nvim-treesitter.parsers").forma = {
      install_info = {
        url = "https://github.com/joshuadavidthomas/tree-sitter-forma",
        queries = "queries",
      },
      tier = 2,
    }
  end,
})

vim.treesitter.language.register("forma", "exact-forma")

vim.api.nvim_create_autocmd("FileType", {
  pattern = "exact-forma",
  callback = function()
    vim.treesitter.start()
  end,
})
```

For local development, replace `url` with `path = "/path/to/tree-sitter-forma"`. Run `:TSInstall forma`.

### Helix

In `~/.config/helix/languages.toml`, add `grammar = "forma"` to the `exact-forma` entry from [`editors/helix/languages.toml`](https://github.com/expo/exact/blob/main/editors/helix/languages.toml), and add the grammar source:

```toml
[[grammar]]
name = "forma"
source = { git = "https://github.com/joshuadavidthomas/tree-sitter-forma", rev = "main" }
```

Copy `queries/` into `~/.config/helix/runtime/queries/exact-forma/` and run `hx --grammar build`.

## Contributing

This is a community-maintained grammar and is not checked by `expo/exact`'s CI. Forma's syntax is small and relatively stable — new token kinds, axis values, or functions usually parse cleanly without grammar changes.

If you hit a parse error on a valid `.forma` file, open an issue or PR with a minimal snippet.

```sh
npx tree-sitter generate
npx tree-sitter test
npx tree-sitter parse path/to/file.forma
```

To check for drift against a local checkout of `expo/exact`:

```sh
find /path/to/exact -name '*.forma' -not -path '*/node_modules/*' \
  -exec npx tree-sitter parse --quiet {} +
```

Commit the regenerated `src/` files alongside any `grammar.js` changes (`nvim-treesitter` and Helix compile `src/` directly).

## References

- [Forma lexer](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/forma/src/lex.rs)
- [Forma parser](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/forma/src/syntax.rs)
- [Forma components](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/forma/src/component.rs)
- [TextMate grammar](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/editors/vscode/syntaxes/exact-forma.tmLanguage.json)

## License

tree-sitter-forma is licensed under the MIT license. See the [`LICENSE`](LICENSE) file for more information.
