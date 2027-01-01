import type { Recipe } from "../recipe"

/** How the default theme draws Native Select. What it does is in components/base/native-select.tsx. */
const recipe = {
  "yk-native-select": "font-sans text-body text-foreground md:text-body-sm",
  "yk-native-select-variant-soft": [
    "bg-soft shadow-soft",
    "not-has-[select:disabled,select:focus-visible,select[aria-invalid=true]]:hover:shadow-soft-hover",
  ],
  "yk-native-select-variant-outline": [
    "border border-outline-border bg-outline-fill",
    "has-[select:enabled]:hover:bg-accent has-[select:enabled]:active:bg-outline-fill-active",
  ],
  "yk-native-select-variant-secondary": [
    "bg-secondary font-medium text-secondary-foreground",
    "has-[select:enabled]:hover:bg-secondary-hover has-[select:enabled]:active:bg-secondary-active",
  ],
  "yk-native-select-size-xs": "h-7 md:text-caption",
  "yk-native-select-size-sm": "h-8",
  "yk-native-select-size-default": "h-9",
  "yk-native-select-size-lg": "h-10",
  "yk-native-select-shape-default": "rounded-lg",
  "yk-native-select-shape-pill": "rounded-full",
  "yk-native-select-control": "rounded-[inherit] bg-transparent",
  "yk-native-select-control-surface": [
    // A placeholder (an empty, disabled option) reads muted while chosen, as Input's
    // does. Only a disabled one: an empty option you can pick ("All countries") is a
    // real choice and keeps the full colour.
    "has-[option[value='']:disabled:checked]:text-muted-foreground",
    // The options keep the menu's colours. Chrome and Firefox on Windows draw the open
    // list with the select's colours, so a muted placeholder would mute every option.
    "[&_option]:bg-popover [&_option]:text-popover-foreground [&_optgroup]:bg-popover [&_optgroup]:text-popover-foreground",
    // Autofill (autocomplete="country") keeps our surface and text: the browser's own
    // fill is held back by a very long transition, as on Input.
    "autofill:transition-[background-color] autofill:delay-[99999s] autofill:duration-0",
  ],
  "yk-native-select-control-size-xs": "ps-2.5 pe-7.25",
  "yk-native-select-control-size-sm": "ps-3 pe-8 md:pe-7.75",
  "yk-native-select-control-size-default": "ps-3 pe-8.5",
  "yk-native-select-control-size-lg": "ps-3.5 pe-9",
  "yk-native-select-control-shape-pill-size-xs": "ps-3 pe-7.25",
  "yk-native-select-control-shape-pill-size-sm": "ps-3.5 pe-8 md:pe-7.75",
  "yk-native-select-control-shape-pill-size-default": "ps-4 pe-8.5",
  "yk-native-select-control-shape-pill-size-lg": "ps-5 pe-9",
  "yk-native-select-chevron": "size-4 -translate-y-1/2 text-muted-foreground",
  "yk-native-select-chevron-size-xs": "size-3.5 [stroke-width:2.571]",
  "yk-native-select-chevron-size-sm": "md:size-3.5 md:[stroke-width:2.571]",
} satisfies Recipe

export default recipe
