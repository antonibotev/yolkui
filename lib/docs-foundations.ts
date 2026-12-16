/**
 * The Foundations pages' own tables (Shadows, Icons), shared by the page and by its
 * Markdown for Copy page and llms-full.txt. Site-only.
 */

export interface ShadowRow {
  token: string
  /** The fill the sample sits on, as the components draw it. */
  fill: string
  /** A popup also draws a hairline edge beside its shadow. */
  edge?: boolean
  use: string
}

export const shadowGroups: { title: string; rows: ShadowRow[] }[] = [
  {
    title: "Elevation",
    rows: [
      { token: "--popover-shadow", fill: "--popover", edge: true, use: "Dropdown Menu, Context Menu, Select, Combobox, Popover, Navigation Menu, Toast." },
      { token: "--dialog-shadow", fill: "--popover", edge: true, use: "Dialog and Alert Dialog, a step deeper than a menu." },
    ],
  },
  {
    title: "Soft surfaces",
    rows: [
      { token: "--shadow-soft", fill: "--soft", use: "The soft Button, fields (Input, Textarea, Select, Combobox, Native Select), Checkbox, Radio Group, Tabs, Segmented Control, Toolbar." },
      { token: "--shadow-soft-hover", fill: "--soft", use: "A field under the pointer: Input, Textarea, Select, Native Select, Checkbox, Radio Group." },
      { token: "--shadow-soft-invalid", fill: "--soft", use: "An invalid field: the ring takes the destructive red." },
      { token: "--shadow-soft-invalid-hover", fill: "--soft", use: "An invalid field under the pointer." },
      { token: "--shadow-accent-soft", fill: "--accent-primary", use: "The accent-soft Button." },
      { token: "--shadow-brand-soft", fill: "--brand", use: "The brand-soft Button." },
    ],
  },
]

export interface GlyphRow {
  /** Lucide's name for the icon (lucide.dev/icons/<name>). */
  lucide: string
  use: string
}

/** Every glyph a component draws, by Lucide's name. tests/lucide-glyphs.test.ts checks the shapes. */
export const componentGlyphs: GlyphRow[] = [
  { lucide: "chevron-down", use: "Accordion, Select, Native Select, Combobox, Navigation Menu, Calendar" },
  { lucide: "chevron-up", use: "Select (scroll arrow), Calendar" },
  { lucide: "chevron-right", use: "Breadcrumb, Pagination, Calendar, submenus" },
  { lucide: "chevron-left", use: "Pagination, Calendar" },
  { lucide: "ellipsis", use: "Breadcrumb, Pagination" },
  { lucide: "check", use: "Select, Combobox, Dropdown Menu, Context Menu, Checkbox (12px)" },
  { lucide: "minus", use: "Checkbox, mixed state (12px)" },
  { lucide: "x", use: "Dialog, Alert, Toast, the Input and Combobox clear button, Combobox chips (12px)" },
  { lucide: "plus", use: "Combobox (14px)" },
  { lucide: "search", use: "Input, Combobox" },
  { lucide: "eye", use: "Input, show password" },
  { lucide: "eye-off", use: "Input, hide password" },
  { lucide: "circle-check", use: "Alert, Toast" },
  { lucide: "triangle-alert", use: "Alert, Toast" },
  { lucide: "circle-alert", use: "Alert, Toast, Field" },
  { lucide: "info", use: "Alert, Toast" },
  { lucide: "loader-circle", use: "Button, Toast" },
  { lucide: "user", use: "Avatar" },
]
