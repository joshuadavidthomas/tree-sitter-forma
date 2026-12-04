import XCTest
import SwiftTreeSitter
import TreeSitterForma

final class TreeSitterFormaTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_forma())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Exact Forma grammar")
    }
}
