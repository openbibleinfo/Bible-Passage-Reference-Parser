// Compile against the package exports with strict declaration checking.
import { bcv_parser } from "bible-passage-reference-parser";
import { bcv_parser as Parser } from "bible-passage-reference-parser/esm/bcv_parser.js";
import * as en from "bible-passage-reference-parser/esm/lang/en.js";

const parser: bcv_parser = new Parser(en);
parser.set_options({ grammar: { cv_sep_us: /^:/ }, psalm_title_strategy: 0 });
const osis: string = parser.parse("Psalm 3:title").osis();
const contextual: bcv_parser = parser.parse_with_context("verse 16", "John 3");

// @ts-expect-error Grammar overrides must still be regexps.
parser.set_options({ grammar: { cv_sep_us: ":" } });
// @ts-expect-error Chaining must retain the parser's type.
parser.parse("John 3:16").unknown_method();
