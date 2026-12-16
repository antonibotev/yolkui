# checkPattern

Drives a rendered widget through its WAI-ARIA Authoring Practices pattern: roles, names, id references, one tab stop, then the pattern's keys from the focused element. `tests/patterns.test.tsx` runs it on every docs example.

Adapted from Vercel UI SDK's `@ui-sdk/core/testing` (https://github.com/vercel-labs/ui, commit 3647512, Apache-2.0, `LICENSE` here). Changes: imports rewired to this folder, `disabled.ts` added, events are no longer marked as trusted (that was for their core), otherwise unchanged.

# checkDirection

Renders an example left to right and right to left (Base UI's `DirectionProvider` and `dir`, as an RTL app sets both), Tabs into a widget and presses each horizontal arrow: ArrowLeft right to left must do what ArrowRight does left to right, in focus and in every aria state on the page. `tests/direction.test.tsx` runs it on every horizontal widget (tabs, radio group, toolbar, menubar, grid, slider) in every docs example that is not already right to left.

Adapted from Vercel UI SDK's `checkDirection` (same commit and license). Theirs mounts a primitive from markup with only `dir` on the page; ours is rewritten for React examples, so only the idea and the comparison are theirs.

# checkServer

Renders an example as a server does (no `window`, `document` or `navigator`; en-US; UTC), then hydrates that HTML as a browser does (bg-BG; UTC+14, with the clock fixed at 12:00 UTC so the two dates differ), and reports a throw on the server, a hydration mismatch, or any error React recovers from. `tests/server.test.tsx` runs it on every docs example.

Adapted from Vercel UI SDK's `checkServer` (same commit and license). Theirs takes the DOM, clock and randomness away from a primitive's parts and reports each read; React code reads `typeof window` legitimately, so ours checks the outcome instead: React's own hydration, in another language and time zone.
