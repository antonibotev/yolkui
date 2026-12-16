import { guideContent } from "@/lib/docs-content"
import { findDocsPage, PAPER_URL, SITE_URL } from "@/lib/docs-nav"

/**
 * The words on the home page. Text marks are the docs': `code`, **lead** and
 * [text](href). The questions come from Introduction's FAQ, so the answers live in
 * one place and only Introduction carries the FAQPage data.
 */

export const landingMeta = {
  title: "YolkUI: Accessible React components with Tailwind CSS",
  description:
    "Accessible React components on Base UI and Tailwind CSS. The CLI copies each one into your project, so you can change any line. Free under the MIT license.",
}

export const hero = {
  title: "Accessible React components you own.",
  lead: `Accessible components on Base UI and Tailwind CSS v4. The CLI copies each one into your project. The same design system lives in [Paper](${PAPER_URL}), with its primitives, tokens and styles.`,
}

export const features = {
  overline: "Accessibility",
  // Section titles are two lines: the second is set a step paler.
  title: ["What I check", "on every component"],
  items: [
    {
      icon: "keyboard",
      title: "Keyboard and screen readers",
      text: "Each component follows its WAI-ARIA pattern, and a screen reader reads every docs example in the tests.",
    },
    {
      icon: "languages",
      title: "Right to left",
      text: "Arrow keys, popups and padding follow the text direction, so Arabic and Hebrew read the right way.",
    },
    {
      icon: "contrast",
      title: "High contrast",
      text: "Focus, selection and edges stay visible in Windows High Contrast mode. Every text color passes WCAG AA in light and dark.",
    },
    {
      icon: "code",
      title: "The code is yours",
      text: "The CLI copies each component into your project. You can change any line, and nothing updates behind your back.",
    },
    {
      icon: "package",
      title: "No icon library needed",
      text: "A component draws its few icons, such as a chevron or a check mark, inside its own file in Lucide's shapes.",
    },
    {
      icon: "palette",
      title: "Works with shadcn/ui",
      text: "The theme tokens, parts and prop names match, so a shadcn theme pastes in and shadcn components sit next to these ones.",
    },
  ],
} as const

export const components = {
  overline: "Components",
  title: ["From Accordion", "to Tooltip"] as [string, string],
  all: "All components",
  items: [
    { name: "accordion", text: "Sections that open and close." },
    { name: "button", text: "Variants, four sizes, loading." },
    { name: "calendar", text: "Pick a date or a range." },
    { name: "combobox", text: "An input that filters a list." },
    { name: "dialog", text: "A window over the page." },
    { name: "dropdown-menu", text: "Actions behind a button." },
    { name: "field", text: "Label, description and error." },
    { name: "select", text: "Choose one option from a list." },
    { name: "slider", text: "A value or range along a track." },
    { name: "tabs", text: "Panels you switch between." },
    { name: "toast", text: "A short message that goes away." },
    { name: "tooltip", text: "A hint on hover and focus." },
  ],
}

/** The questions shown, in this order, by their text in Introduction's FAQ. */
const questionOrder = [
  "Is YolkUI free?",
  "How do I get updates?",
  "Does it work with shadcn/ui?",
  "Do I need an icon library?",
  "Can I use it in production?",
]

const introFaq = guideContent["/docs"]?.find((section) => section.faq)?.faq ?? []

export const faq = {
  overline: "FAQ",
  title: ["Common", "questions"] as [string, string],
  items: questionOrder.map((question) => {
    const item = introFaq.find((entry) => entry.question === question)
    if (!item) throw new Error(`Introduction has no question "${question}"`)
    // Introduction links its own sections by hash; from here they need its path.
    return { ...item, answer: item.answer.replaceAll("](#", "](/docs#") }
  }),
}

export const footer = {
  text: "Accessible React components on Base UI and Tailwind CSS. Free under the MIT license. Made by [Antoni Botev](https://antonibotev.com).",
}

/**
 * The home page as Markdown for AI tools, at /index.md and at / when a request accepts
 * text/markdown: the same words, with site links made absolute.
 */
export function homeMarkdown() {
  const out = [
    `# ${hero.title}`,
    hero.lead,
    `[Installation](/docs/installation) · [All components](/docs/components)`,
    `## ${features.title.join(" ")}`,
    ...features.items.flatMap((item) => [`### ${item.title}`, item.text]),
    `## ${components.title.join(" ")}`,
    components.items.map((item) => `- [${componentTitle(item.name)}](/docs/components/${item.name}): ${item.text}`).join("\n"),
    `[${components.all}](/docs/components)`,
    `## ${faq.title.join(" ")}`,
    ...faq.items.flatMap((item) => [`### ${item.question}`, item.answer]),
    footer.text,
  ]
  return out.join("\n\n").replace(/\]\(\//g, `](${SITE_URL}/`) + "\n"
}

/** "dropdown-menu" → "Dropdown Menu", as the nav names the page. */
function componentTitle(name: string) {
  return findDocsPage(`/docs/components/${name}`)?.title ?? name
}
