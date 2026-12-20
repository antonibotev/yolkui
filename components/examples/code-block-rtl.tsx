import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"

const code = `npm install
npm run dev`

/** On a right to left page the header mirrors: the title on the right, the button on the left. The code still reads left to right. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function CodeBlockRtl() {
  return (
    <CodeBlock dir="rtl" lang="ar" className="max-w-xl">
      <CodeBlockHeader>
        {/* "Terminal" */}
        <CodeBlockTitle className="font-sans">الطرفية</CodeBlockTitle>
        <CodeBlockActions>
          {/* "Copy" */}
          <CodeBlockCopyButton value={code} aria-label="نسخ" />
        </CodeBlockActions>
      </CodeBlockHeader>
      {/* "Start commands" */}
      <CodeBlockContent lang="en" aria-label="أوامر التشغيل">
        {code}
      </CodeBlockContent>
    </CodeBlock>
  )
}
