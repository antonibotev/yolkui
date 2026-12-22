# Contributing

Thanks for helping with YolkUI. One person makes it, so a reply can take a few days.

## Report a bug or ask for something

Open an [issue](https://github.com/antonibotev/yolkui/issues/new/choose). For a bug, a small example that shows the problem helps most. For a security problem, follow [SECURITY.md](SECURITY.md) and don't open a public issue.

## Change the code

For anything larger than a small fix, open an issue first, so you don't spend time on a change I can't take.

You need Node.js 24, the version the checks on GitHub run.

```sh
npm install
npm run dev
```

Each file in `components/ui/` comes from two others: `components/base/` (what the component does) and `themes/default/` (how it looks). Edit those two, then run `npm run themes` to write the file in `components/ui/`.

A few rules hold for every component:

- Use the tokens in `app/globals.css`, never a raw color.
- Use logical properties (`ps-*`, `me-*`), so the component also works right to left.
- Keep the keyboard, the focus outline and the screen reader text working.
- Add a test that fails without your change.

## Before you open a pull request

```sh
npm run lint
npm run typecheck
npm test
```

GitHub runs the same checks and the browser tests on your pull request.

I may apply an accepted change by hand in the next release commit and then close the pull request. You get credit as a co-author of that commit.

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).
