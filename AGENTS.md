# Using the Bible Passage Reference Parser

Use ES modules (ESM) for new integrations. You can share one parser core across multiple languages. Reserve CommonJS for projects that require it for compatibility. See [setup](README.md#setup).

```js
import { bcv_parser } from "bible-passage-reference-parser/esm/bcv_parser.js";
import * as en from "bible-passage-reference-parser/esm/lang/en.js";

const parser = new bcv_parser(en);
parser.parse("John 3:16 NIV").osis(); // "John.3.16"
parser.parse_with_context("verse 17", "John 3:16").osis(); // "John.3.17"
```

Both parse methods return the parser itself. Read the result before the next parse replaces it. Options persist across calls. Pass context explicitly as the second argument when a reference depends on earlier text.

- **Language** — Use the [bundled filename prefixes](README.md#supported-languages), such as `en` for English. For mixed-language input, [build a parser for the languages you need](README.md#cross-language-support).
- **Output** — Use `.osis()` for a reference string, `.osis_and_translations()` for translation codes, or `.osis_and_indices()` to locate matches in text. See [parsing](README.md#parsing).
- **Unicode and highlighting** — The parser expects NFC and does not normalize input. If needed, use `const text = input.normalize("NFC")` before parsing. Use `text.slice(...match.indices)` on that same string. [Normalization can shift offsets](README.md#unicode).
- **Validation** — The parser extracts references from prose. A match alone does not establish that the entire input is a valid reference. See [caveats](README.md#caveats).
- **Options** — Standalone book names are ignored by default. To include the Apocrypha, use `parser.set_options({ testaments: "ona" })`. See [options](README.md#options) for punctuation, OSIS compaction, and versification.
