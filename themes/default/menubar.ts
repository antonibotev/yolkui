import type { Recipe } from "../recipe"

/** How the default theme draws Menubar. What it does is in components/base/menubar.tsx. */
const recipe = {
  "yk-menubar": "gap-1 rounded-xl bg-outline-fill p-1 inset-ring inset-ring-outline-border",
  "yk-menubar-scroller": "-m-1 w-fit p-1",
  "yk-menubar-scroller-horizontal": "data-[orientation=horizontal]:max-w-[calc(100%+--spacing(2))]",
} satisfies Recipe

export default recipe
