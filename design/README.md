# YolkUI in Elyx

This folder holds YolkUI's design files for [Elyx](https://elyx.design), a design editor that draws React components on its canvas. Elyx draws the real components from `components/ui`, so a board always shows the code as it is.

- `tokens/` holds the theme: every color in light and dark, the radius steps and the text roles.
- `foundations/` shows the theme: the colors (Tailwind's palette, every color token with its contrast, and the tokens grouped by the Tailwind color they use), the type scales and text roles, the spacing and radius steps, the shadows and every icon a component draws.
- `all-components.elyx` shows every component on one board. Start here.
- `components/` holds one board per component: its demo, then the examples from its docs page in the order Parts, Variants, Sizes, Layout, Content, States, In context and On a phone. Light is on the left and dark on the right.

## Open it

1. Install the Elyx app and the CLI: `npm install -g @elyx-design/cli`.
2. Run `npm install` and `npm run elyx:css` in the repository. Elyx reads CSS as it is, so this builds the Tailwind styles into `elyx/app.css`.
3. Open the repository folder in Elyx and open `design/all-components.elyx`.

Run `npm run elyx:css` again after a style changes.

## Keep it current

The boards and tokens come from the code. Run `npm run elyx:tokens` and `npm run elyx:foundations` after a token changes, `npm run elyx:foundations` after a component draws a new icon, and `npm run elyx:boards` after a docs page gains, loses or reorders an example. `tests/elyx.test.ts` fails until you do. `npm run elyx:check` draws every example with Elyx and lists what failed, which is worth a run after each Elyx release.

## What still draws differently

I checked the boards with Elyx 1.0.2. `elyx/elyx.css` fixes what it can, and a few things wait for Elyx:

- A Slider's thumb sits in the middle whatever its value, because Elyx measures nothing yet.
- A long Badge label is cut at both ends instead of ending in an ellipsis.
- An image from the `public` folder does not draw, and Arabic text draws as boxes. The boards leave out the right to left examples.

[YolkUI in Elyx](https://yolkui.com/docs/elyx) on the docs site sets up Elyx for your own project.
