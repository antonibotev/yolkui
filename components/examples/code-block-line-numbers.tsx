import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"

const code = `function total(items) {
  return items.reduce((sum, item) => sum + item.price, 0)
}

console.log(total(cart))`

/** `lineNumbers` splits the string into lines and numbers them. Select the code: the numbers stay behind. */
export default function CodeBlockLineNumbers() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent lineNumbers aria-label="total.js">
        {code}
      </CodeBlockContent>
    </CodeBlock>
  )
}
