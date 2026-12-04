package tree_sitter_forma_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_forma "github.com/joshuadavidthomas/tree-sitter-forma/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_forma.Language())
	if language == nil {
		t.Errorf("Error loading Exact Forma grammar")
	}
}
