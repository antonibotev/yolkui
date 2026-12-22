# YolkUI

[![YolkUI components: a slider, switches, buttons, a select and charts](public/share-image.png)](https://yolkui.com)

Accessible React components on [Base UI](https://base-ui.com) and Tailwind CSS v4. You don't install YolkUI as a package: the CLI copies each component's source into your project, and from then on the code is yours to change.

Docs, examples and the full list of components: [yolkui.com](https://yolkui.com).

It is a personal project and still young. It supports React only, and it needs React 19.2, Tailwind CSS v4 and an import alias such as `@/`.

## Use it

```sh
npx @yolkui/cli init              # tokens, cn() and components.json
npx @yolkui/cli add button input  # components and what they need
```

Token names, parts and props follow shadcn/ui, so a shadcn theme pastes in. The CLI's options are in [cli/README.md](cli/README.md).

## Work on it

```sh
npm install
npm run dev        # the docs site and the playground, on localhost:3000
npm test           # unit, accessibility and screen reader tests (Vitest)
npm run test:e2e   # browser tests (Playwright) against a production build
```

- `components/base/`: what each component does, with a `yk-` name where a look goes
- `themes/default/`: how each component looks, the classes behind those names
- `components/ui/`: the components the CLI ships, one file each. `npm run themes` writes them from the two folders above, so edit those, not these
- `components/examples/`: the docs examples, which the playground and the browser tests also use
- `app/globals.css`: the design tokens for light and dark mode
- `cli/`: the `@yolkui/cli` package
- `design/`: the design files for [Elyx](https://elyx.design), one board per component ([design/README.md](design/README.md))
- `elyx/`: what Elyx needs to draw the components on its canvas
- `tests/`, `e2e/`: unit and browser tests

To report a bug or send a change, read [CONTRIBUTING.md](CONTRIBUTING.md). Each CLI version has its [release notes](https://github.com/antonibotev/yolkui/releases).

## Credits

- [Base UI](https://base-ui.com) for the behaviour of every interactive component (MIT).
- [Lucide](https://lucide.dev) for the glyphs inside components, copied into each file (ISC).
- [Paper Mono](https://paper.design) for code on the site (SIL Open Font License 1.1, `app/fonts/PaperMono-OFL.txt`).
- The test helpers in `tests/patterns/` adapt [Vercel UI SDK](https://github.com/vercel-labs/ui)'s (Apache 2.0, `tests/patterns/LICENSE`).

## License

MIT, see [LICENSE](LICENSE).
