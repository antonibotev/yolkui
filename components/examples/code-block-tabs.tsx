import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton } from "@/components/ui/code-block"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const commands = [
  { name: "npm", code: "npm install @base-ui/react" },
  { name: "pnpm", code: "pnpm add @base-ui/react" },
  { name: "yarn", code: "yarn add @base-ui/react" },
]

/** One block per tab, for the same command in several package managers or one example in several files. */
export default function CodeBlockTabs() {
  return (
    <Tabs defaultValue="npm" className="w-full max-w-xl gap-4">
      <TabsList aria-label="Package manager">
        {commands.map((command) => (
          <TabsTrigger key={command.name} value={command.name}>
            {command.name}
          </TabsTrigger>
        ))}
      </TabsList>
      {commands.map((command) => (
        <TabsContent key={command.name} value={command.name}>
          <CodeBlock>
            <CodeBlockActions>
              <CodeBlockCopyButton value={command.code} />
            </CodeBlockActions>
            <CodeBlockContent aria-label={`Install with ${command.name}`}>{command.code}</CodeBlockContent>
          </CodeBlock>
        </TabsContent>
      ))}
    </Tabs>
  )
}
