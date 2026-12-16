import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's own font sizes. Our semantic type roles
 * (`text-label`, `text-h1`, …) look like colours to it, so it drops them the
 * moment a real colour follows — `cn("text-label", "text-primary-foreground")`
 * silently returned only the colour. Naming the roles here keeps both.
 *
 * Every role added to `@theme` in globals.css must be listed.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "body-lg",
            "body",
            "body-sm",
            "label",
            "label-sm",
            "caption",
            "overline",
            "overline-mono",
            "code",
          ],
        },
      ],
    },
  },
});

/** Merge class names, letting later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
