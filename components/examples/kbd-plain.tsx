import { FilePlus, FolderOpen, Save } from "lucide-react"

import { Kbd } from "@/components/ui/kbd"

const actions = [
  { label: "New file", icon: FilePlus, key: "N" },
  { label: "Open", icon: FolderOpen, key: "O" },
  { label: "Save", icon: Save, key: "S" },
]

/** variant="plain" draws the key as text, so nothing sits on the row's own fill when the pointer lights it. */
export default function KbdPlain() {
  return (
    <ul aria-label="File" className="flex w-full max-w-56 flex-col">
      {actions.map(({ label, icon: Icon, key }) => (
        <li key={key}>
          <button
            type="button"
            className="flex h-8 w-full items-center gap-2 rounded-sm px-2 font-sans text-body-sm text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <Icon aria-hidden="true" className="size-4 text-muted-foreground [stroke-width:2.25]" />
            {label}
            <Kbd variant="plain" className="ms-auto">
              <span aria-hidden="true">⌘{key}</span>
              <span className="sr-only">Command {key}</span>
            </Kbd>
          </button>
        </li>
      ))}
    </ul>
  )
}
