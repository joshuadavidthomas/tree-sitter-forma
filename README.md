# tree-sitter-forma

[Exact Forma](https://github.com/expo/exact) grammar for [tree-sitter](https://tree-sitter.github.io/tree-sitter/). Tracks Exact commit [`a261a838`](https://github.com/expo/exact/tree/a261a838).

## Usage

### Neovim

Configure the `.forma` filetype (see [`exact-contract.lua`](https://github.com/expo/exact/blob/main/editors/neovim/exact-contract.lua)), register the grammar with `nvim-treesitter`, and start highlighting on the `exact-forma` filetype:

```lua
vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    require("nvim-treesitter.parsers").forma = {
      install_info = {
        path = "/path/to/tree-sitter-forma",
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

Run `:TSInstall forma`.

### Helix

In `~/.config/helix/languages.toml`, add `grammar = "forma"` to the `exact-forma` entry from [`editors/helix/languages.toml`](https://github.com/expo/exact/blob/main/editors/helix/languages.toml), and add the grammar source:

```toml
[[grammar]]
name = "forma"
source = { path = "/path/to/tree-sitter-forma" }
```

Copy `queries/` into `~/.config/helix/runtime/queries/exact-forma/` and run `hx --grammar build`.

## Development

```sh
npx tree-sitter generate
npx tree-sitter test
npx tree-sitter parse path/to/file.forma
```

## References

- [Forma lexer](https://github.com/expo/exact/blob/main/forma/src/lex.rs)
- [Forma parser](https://github.com/expo/exact/blob/main/forma/src/syntax.rs)
- [Forma components](https://github.com/expo/exact/blob/main/forma/src/component.rs)
- [TextMate grammar](https://github.com/expo/exact/blob/main/editors/vscode/syntaxes/exact-forma.tmLanguage.json)
