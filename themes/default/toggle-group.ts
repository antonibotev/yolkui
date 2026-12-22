import type { Recipe } from "../recipe"

/** How the default theme draws Toggle Group. What it does is in components/base/toggle-group.tsx. */
const recipe = {
  "yk-toggle-group": "gap-(--toggle-group-gap)",
  "yk-toggle-group-item": [
    // spacing 0 joins the items: only the group's ends keep their corners, and
    // outline items share one border at each seam. Logical sides, so RTL flips.
    "group-data-[spacing=0]/toggle-group:rounded-none",
    "group-data-[spacing=0]/toggle-group:group-data-[orientation=horizontal]/toggle-group:first:rounded-s-lg group-data-[spacing=0]/toggle-group:group-data-[orientation=horizontal]/toggle-group:last:rounded-e-lg",
    "group-data-[spacing=0]/toggle-group:group-data-[orientation=vertical]/toggle-group:first:rounded-t-lg group-data-[spacing=0]/toggle-group:group-data-[orientation=vertical]/toggle-group:last:rounded-b-lg",
    "group-data-[spacing=0]/toggle-group:group-data-[shape=pill]/toggle-group:group-data-[orientation=horizontal]/toggle-group:first:rounded-s-full group-data-[spacing=0]/toggle-group:group-data-[shape=pill]/toggle-group:group-data-[orientation=horizontal]/toggle-group:last:rounded-e-full",
    "group-data-[spacing=0]/toggle-group:group-data-[orientation=horizontal]/toggle-group:data-[variant=outline]:not-first:border-s-0",
    "group-data-[spacing=0]/toggle-group:group-data-[orientation=vertical]/toggle-group:data-[variant=outline]:not-first:border-t-0",
  ],
} satisfies Recipe

export default recipe
