"use client"

import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/docs/code-block"
import { InlineCode } from "@/components/docs/inline-code"
import { cliCommand, installCommand, type Manager, managers, shellCommand } from "@/lib/docs-install"

const STORAGE_KEY = "yolkui-package-manager"

const CHANGE = "yolkui-package-manager-change"

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE, onChange)
    window.removeEventListener("storage", onChange)
  }
}

// Kept in memory too, so the tabs still switch where storage is blocked.
let chosen: Manager | null = null

function read(): Manager {
  if (chosen) return chosen
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && managers.some((m) => m.id === saved)) return saved as Manager
  } catch {}
  return "pnpm"
}

/** The reader's package manager, kept across pages; pnpm on the server and until read. */
function useManager() {
  const manager = React.useSyncExternalStore(subscribe, read, () => "pnpm" as Manager)
  const choose = (value: Manager) => {
    chosen = value
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {}
    window.dispatchEvent(new Event(CHANGE))
  }
  return [manager, choose] as const
}

export interface ManualInstall {
  /** npm packages the file imports, as `name@range`. */
  dependencies: string[]
  /** Other YolkUI items it needs, by name (theme and utils included). */
  needs: string[]
  files: { path: string; content: string }[]
}

/**
 * Installation: CLI or by hand. The CLI tab has the four package managers; the
 * manual tab lists what to install, what to add first, and the file to copy.
 */
export function InstallTabs({
  name,
  cli,
  manual,
  html,
}: {
  name: string
  cli: string
  manual: ManualInstall
  /** Each command and file, coloured on the server, by its text. */
  html: Record<string, string>
}) {
  const [manager, setManager] = useManager()
  return (
    <Tabs defaultValue="cli" className="flex flex-col gap-3">
      <TabsList size="sm" shape="pill" aria-label="How to install" className="self-start">
        <TabsTrigger value="cli">CLI</TabsTrigger>
        <TabsTrigger value="manual">Manual</TabsTrigger>
      </TabsList>
      <TabsContent value="cli" className="flex flex-col gap-3">
        <Tabs value={manager} onValueChange={(value) => setManager(value as Manager)}>
          <TabsList size="sm" variant="line" aria-label="Package manager">
            {managers.map((m) => (
              <TabsTrigger key={m.id} value={m.id}>
                {m.id}
              </TabsTrigger>
            ))}
          </TabsList>
          {managers.map((m) => (
            <TabsContent key={m.id} value={m.id} className="pt-3">
              <CodeBlock code={cliCommand(m.id, cli, name)} html={html[cliCommand(m.id, cli, name)]} />
            </TabsContent>
          ))}
        </Tabs>
      </TabsContent>
      <TabsContent value="manual">
        <ol className="flex flex-col gap-5 text-body-sm leading-6 text-muted-foreground">
          {manual.dependencies.length ? (
            <li className="flex flex-col gap-3">
              <span>Install the packages it uses.</span>
              <CodeBlock
                code={installCommand(manager, manual.dependencies)}
                html={html[installCommand(manager, manual.dependencies)]}
              />
            </li>
          ) : null}
          {manual.needs.length ? (
            <li className="flex flex-col gap-2">
              <span>
                Add what it builds on first:{" "}
                {manual.needs.map((need, i) => (
                  <React.Fragment key={need}>
                    {i ? ", " : null}
                    <InlineCode>{need}</InlineCode>
                  </React.Fragment>
                ))}
                . The theme is the tokens in your CSS file (see Theming); utils is <InlineCode>lib/utils.ts</InlineCode>.
              </span>
            </li>
          ) : null}
          {manual.files.map((file) => (
            <li key={file.path} className="flex flex-col gap-3">
              <span>
                Copy <InlineCode>{file.path}</InlineCode> into your project and update the import paths if yours differ.
              </span>
              <CodeBlock code={file.content} html={html[file.content]} title={file.path.split("/").pop()} />
            </li>
          ))}
        </ol>
      </TabsContent>
    </Tabs>
  )
}

/**
 * A guide's command in each package manager's words; the choice is the same one the
 * Installation tabs remember.
 */
export function ShellTabs({ shell, html }: { shell: string; html: Record<string, string> }) {
  const [manager, setManager] = useManager()
  return (
    <Tabs value={manager} onValueChange={(value) => setManager(value as Manager)}>
      <TabsList size="sm" variant="line" aria-label="Package manager">
        {managers.map((m) => (
          <TabsTrigger key={m.id} value={m.id}>
            {m.id}
          </TabsTrigger>
        ))}
      </TabsList>
      {managers.map((m) => (
        <TabsContent key={m.id} value={m.id} className="pt-3">
          <CodeBlock code={shellCommand(m.id, shell)} html={html[shellCommand(m.id, shell)]} />
        </TabsContent>
      ))}
    </Tabs>
  )
}
