"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/docs/code-block"

/** A live example with its source: Preview / Code, our own Tabs as a pill. */
export function ComponentPreview({
  code,
  html,
  title,
  children,
}: {
  code: string
  html?: string
  title?: string
  children: React.ReactNode
}) {
  return (
    <Tabs defaultValue="preview">
      <TabsList size="sm" shape="pill" aria-label="Example">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
      <TabsContent
        value="preview"
        data-preview=""
        className="flex min-h-70 items-center justify-center-safe overflow-x-auto rounded-xl bg-(--docs-panel) [--avatar-cutout:var(--docs-panel)] p-6 shadow-[inset_0_0_0_1px_var(--preview-border)] forced-colors:border forced-colors:border-[CanvasText]"
      >
        {children}
      </TabsContent>
      <TabsContent value="code">
        <CodeBlock code={code} html={html} title={title} />
      </TabsContent>
    </Tabs>
  )
}
