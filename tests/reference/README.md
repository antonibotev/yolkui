# Reference copies the tests read

Copies, never edited, so the coverage tests do not depend on the network.

| folder | what | source | license |
|---|---|---|---|
| `apg/` | The WAI-ARIA Authoring Practices pattern pages (`<pattern>-pattern.html`, the text of w3.org/WAI/ARIA/apg/patterns/), read line by line by `tests/apg-coverage.ts` | [w3c/aria-practices](https://github.com/w3c/aria-practices) `content/patterns/*/*-pattern.html`, commit `f14b249` (2026-11-13) | [W3C Software and Document License](https://www.w3.org/Consortium/Legal/copyright-software). Copyright © W3C® (MIT, ERCIM, Keio, Beihang) |
| `base-ui/` | Base UI's API tables per component (`<name>.md`, from `docs/components/<name>/types.md`), read by `tests/props-coverage.test.ts` | [mui/base-ui](https://github.com/mui/base-ui) `docs/src/app/(docs)/react/components`, commit `eb9e548` (2026-11-19) | MIT, Copyright (c) Material-UI SAS |

`sh tests/reference/apg-check.sh` reports which APG pages changed upstream; `--update` takes them and runs `tests/apg-coverage.test.ts`, whose failure lists every changed or new line. Base UI's tables are refreshed with the Base UI docs copy, when Base UI in `package.json` moves.
