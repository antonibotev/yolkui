import type { ReactNode } from "react"
import { ArrowRight, Check, CircleAlert, Mail, Plus, Search } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

/** The samples beside each topic of the guide boards in design/1-guide, drawn with the real components. */

const Caption = ({ children }: { children: ReactNode }) => <span className="text-xs text-muted-foreground">{children}</span>

const Token = ({ name, swatch }: { name: string; swatch?: string }) => (
  <span className="inline-flex items-center gap-2 rounded-md bg-card px-2.5 py-1.5 font-mono text-xs text-foreground ring-1 ring-hairline">
    {swatch ? <span className={`size-3.5 rounded-xs ring-1 ring-hairline ${swatch}`} /> : null}
    {name}
  </span>
)

const Arrow = () => <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={2.571} />

const Labeled = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col items-center gap-2">
    {children}
    <Caption>{label}</Caption>
  </div>
)

const Code = ({ lines }: { lines: string[] }) => (
  <pre className="rounded-lg bg-card px-4 py-3 font-mono text-xs leading-6 text-foreground ring-1 ring-hairline">{lines.join("\n")}</pre>
)

export function AboutSample() {
  return (
    <div className="flex items-center gap-4">
      <Button size="sm">Get started</Button>
      <Input size="sm" placeholder="you@example.com" className="w-48" leading={<Mail />} />
      <label className="flex items-center gap-2 text-sm text-foreground">
        <Switch defaultChecked />
        Email notifications
      </label>
      <Badge tone="success" size="sm">
        <Check />
        WCAG AA
      </Badge>
    </div>
  )
}

export function CodeSample() {
  return <Code lines={["$ npx @yolkui/cli init", "$ npx @yolkui/cli add button", "→ components/ui/button.tsx", "", "$ npx @yolkui/cli init --elyx"]} />
}

export function PropsSample() {
  return (
    <div className="flex items-end gap-8">
      <Labeled label="1. Place a Button">
        <Button size="sm">Save</Button>
      </Labeled>
      <Labeled label="2. variant: outline">
        <Button size="sm" variant="outline">
          Save
        </Button>
      </Labeled>
      <Labeled label="3. shape: pill, with an icon">
        <Button size="sm" variant="outline" shape="pill">
          <Check />
          Save
        </Button>
      </Labeled>
    </div>
  )
}

export function BoardSample() {
  return (
    <div className="flex w-104 flex-col gap-3 rounded-lg bg-card p-4 ring-1 ring-hairline">
      <span className="text-sm font-medium text-foreground">Variants</span>
      <div className="flex items-center gap-2">
        <Button size="xs">Default</Button>
        <Button size="xs" variant="outline">
          Outline
        </Button>
        <Button size="xs" variant="ghost">
          Ghost
        </Button>
      </div>
      <Caption>Parts · Variants · Sizes · Layout · Content · States · In context · On a phone</Caption>
    </div>
  )
}

export function TokenSample() {
  return (
    <div className="flex items-center gap-3">
      <Token name="--primary" swatch="bg-primary" />
      <Arrow />
      <Token name="--color-gray-900" swatch="bg-gray-900" />
    </div>
  )
}

export function ThemesSample() {
  const side = (theme: "light" | "dark") => (
    <div data-theme={theme} className="flex w-56 flex-col items-center gap-3 rounded-lg bg-background p-5 text-foreground ring-1 ring-hairline">
      <div className="flex items-center gap-3">
        <Button size="sm">Save</Button>
        <label className="flex items-center gap-2 text-sm">
          <Switch defaultChecked />
          Sync
        </label>
      </div>
      <span className="font-mono text-xs text-muted-foreground">--primary</span>
    </div>
  )
  return (
    <div className="flex gap-4">
      {side("light")}
      {side("dark")}
    </div>
  )
}

export function AccessibilitySample() {
  return (
    <div className="flex items-end gap-8">
      <Labeled label="Focus, 2px outline">
        <Button size="sm" className="outline-2 outline-offset-2 outline-ring outline-solid">
          Save
        </Button>
      </Labeled>
      <Labeled label="Disabled, still focusable">
        <Button size="sm" disabled>
          Save
        </Button>
      </Labeled>
      <Labeled label="An icon and a word">
        <Badge tone="destructive" size="sm">
          <CircleAlert />
          Failed
        </Badge>
      </Labeled>
    </div>
  )
}

export function FontsSample() {
  return (
    <div className="flex items-end gap-12">
      <Labeled label="Inter">
        <span className="text-4xl text-foreground">Aa</span>
      </Labeled>
      <Labeled label="Paper Mono">
        <span className="font-mono text-2xl text-foreground">--primary</span>
      </Labeled>
      <Labeled label="Lucide, 16px, 1.5px line">
        <span className="flex items-center gap-3 text-foreground">
          <Search className="size-4" strokeWidth={2.25} />
          <Check className="size-4" strokeWidth={2.25} />
          <Plus className="size-4" strokeWidth={2.25} />
        </span>
      </Labeled>
    </div>
  )
}

export function FeedbackSample() {
  return (
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar size="sm">
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">Antoni Botev</span>
          <Caption>@Sinote</Caption>
        </div>
      </div>
      <Badge emphasis="outline" size="sm">
        MIT license
      </Badge>
      <Button size="sm" variant="outline">
        Open an issue
        <ArrowRight />
      </Button>
    </div>
  )
}

export function LayersSample() {
  return (
    <div className="flex items-start gap-3">
      <Labeled label="Primitive">
        <Token name="--color-gray-900" swatch="bg-gray-900" />
      </Labeled>
      <div className="pt-2">
        <Arrow />
      </div>
      <Labeled label="Semantic">
        <Token name="--primary" swatch="bg-primary" />
      </Labeled>
      <div className="pt-2">
        <Arrow />
      </div>
      <Labeled label="Utility">
        <Token name="bg-primary" />
      </Labeled>
      <div className="pt-2">
        <Arrow />
      </div>
      <Labeled label="Component">
        <Button size="sm">Save</Button>
      </Labeled>
    </div>
  )
}

export function NamesSample() {
  const rows: [string, string, string][] = [
    ["--primary", "colors.colors.primary", "bg-primary"],
    ["--border", "colors.colors.border", "bg-border"],
  ]
  return (
    <div className="grid grid-cols-[auto_auto_auto_auto] items-center gap-x-6 gap-y-3 rounded-lg bg-card px-5 py-4 font-mono text-xs text-foreground ring-1 ring-hairline">
      <Caption>Code</Caption>
      <Caption>Elyx</Caption>
      <Caption>Light</Caption>
      <Caption>Dark</Caption>
      {rows.map(([code, elyx, fill]) => [
        <span key={`${code}-code`}>{code}</span>,
        <span key={`${code}-elyx`}>{elyx}</span>,
        <span key={`${code}-light`} data-theme="light" className={`size-4 rounded-xs ring-1 ring-hairline ${fill}`} />,
        <span key={`${code}-dark`} data-theme="dark" className={`size-4 rounded-xs ring-1 ring-hairline ${fill}`} />,
      ])}
    </div>
  )
}

export function SuffixesSample() {
  const tokens: [string, string][] = [
    ["--destructive", "bg-destructive"],
    ["--destructive-foreground", "bg-destructive-foreground"],
    ["--destructive-hover", "bg-destructive-hover"],
    ["--destructive-active", "bg-destructive-active"],
    ["--destructive-subtle", "bg-destructive-subtle"],
    ["--destructive-separator", "bg-destructive-separator"],
  ]
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-card px-5 py-4 ring-1 ring-hairline">
      {tokens.map(([name, fill]) => (
        <span key={name} className="flex items-center gap-2 font-mono text-xs text-foreground">
          <span className={`size-3.5 rounded-xs ring-1 ring-hairline ${fill}`} />
          {name}
        </span>
      ))}
    </div>
  )
}

export function GroupsSample() {
  const rows: [string, string, string][] = [
    ["Colors", "--primary, --border", "1-colors.elyx"],
    ["Text roles", "--text-body, --text-h2", "2-typography.elyx"],
    ["Spacing and radius", "--spacing, --radius-lg", "3-spacing-radius.elyx"],
    ["Shadows", "--popover-shadow", "4-shadows.elyx"],
  ]
  return (
    <div className="grid grid-cols-[auto_auto_auto] gap-x-8 gap-y-3 rounded-lg bg-card px-5 py-4 text-xs text-foreground ring-1 ring-hairline">
      <Caption>Group</Caption>
      <Caption>For example</Caption>
      <Caption>Board</Caption>
      {rows.map(([group, example, file]) => [
        <span key={`${group}-group`} className="font-medium">
          {group}
        </span>,
        <span key={`${group}-example`} className="font-mono">
          {example}
        </span>,
        <span key={`${group}-file`} className="font-mono text-muted-foreground">
          {file}
        </span>,
      ])}
    </div>
  )
}

export function ThemeCodeSample() {
  return <Code lines={[":root {", "  --radius: 0.5rem;", "  --primary: var(--color-gray-900);", "}", ".dark {", "  --primary: var(--color-gray-50);", "}"]} />
}
