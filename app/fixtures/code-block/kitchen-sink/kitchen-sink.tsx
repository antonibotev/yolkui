"use client"

import * as React from "react"

import CodeBlockActions from "@/components/examples/code-block-actions"
import CodeBlockBasic from "@/components/examples/code-block-basic"
import CodeBlockDemo from "@/components/examples/code-block-demo"
import CodeBlockDestructive from "@/components/examples/code-block-destructive"
import CodeBlockDiff from "@/components/examples/code-block-diff"
import CodeBlockFloatingActions from "@/components/examples/code-block-floating-actions"
import CodeBlockHeader from "@/components/examples/code-block-header"
import CodeBlockHeight from "@/components/examples/code-block-height"
import CodeBlockHighlightedLines from "@/components/examples/code-block-highlighted-lines"
import CodeBlockHighlighting from "@/components/examples/code-block-highlighting"
import CodeBlockLineNumbers from "@/components/examples/code-block-line-numbers"
import CodeBlockRtl from "@/components/examples/code-block-rtl"
import CodeBlockShowMore from "@/components/examples/code-block-show-more"
import CodeBlockSize from "@/components/examples/code-block-size"
import CodeBlockStartLine from "@/components/examples/code-block-start-line"
import CodeBlockTabs from "@/components/examples/code-block-tabs"
import CodeBlockWrap from "@/components/examples/code-block-wrap"

/** Every variant on one page: the docs examples and the props they leave out. */
export function CodeBlockKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["actions", <CodeBlockActions key="code-block-actions" />],
    ["basic", <CodeBlockBasic key="code-block-basic" />],
    ["demo", <CodeBlockDemo key="code-block-demo" />],
    ["destructive", <CodeBlockDestructive key="code-block-destructive" />],
    ["diff", <CodeBlockDiff key="code-block-diff" />],
    ["floating actions", <CodeBlockFloatingActions key="code-block-floating-actions" />],
    ["header", <CodeBlockHeader key="code-block-header" />],
    ["height", <CodeBlockHeight key="code-block-height" />],
    ["highlighted lines", <CodeBlockHighlightedLines key="code-block-highlighted-lines" />],
    ["highlighting", <CodeBlockHighlighting key="code-block-highlighting" />],
    ["line numbers", <CodeBlockLineNumbers key="code-block-line-numbers" />],
    ["rtl", <CodeBlockRtl key="code-block-rtl" />],
    ["show more", <CodeBlockShowMore key="code-block-show-more" />],
    ["size", <CodeBlockSize key="code-block-size" />],
    ["start line", <CodeBlockStartLine key="code-block-start-line" />],
    ["tabs", <CodeBlockTabs key="code-block-tabs" />],
    ["wrap", <CodeBlockWrap key="code-block-wrap" />],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
