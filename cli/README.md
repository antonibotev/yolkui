# @yolkui/cli

Add [YolkUI](https://yolkui.com) components to your React project. The CLI copies each component's source into your project, with the components it uses, its npm packages and the design tokens. You install no YolkUI package: the code is yours to change.

Needs React 19.2, Tailwind CSS v4 and an import alias such as `@/`.

```sh
npx @yolkui/cli init                # tokens, cn() and components.json
npx @yolkui/cli add button input    # components and what they need
npx @yolkui/cli list                # every component
```

## Options

| Option | |
|---|---|
| `-y`, `--yes` | Take the default answer to every question and keep existing files. |
| `-o`, `--overwrite` | Replace files that already exist and differ. |
| `--no-install` | Print the install command instead of running it. |
| `--cwd <dir>` | Run in another folder. |
| `--registry <url>` | Read another registry (default `https://yolkui.com/r`, or `YOLKUI_REGISTRY`). |

Paths come from `components.json`. Docs: https://yolkui.com/docs/cli

MIT
