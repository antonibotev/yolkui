import * as React from "react"
import { describe, expect, it } from "vitest"

import CodeBlockDemo from "@/components/examples/code-block-demo"
import CodeBlockDiff from "@/components/examples/code-block-diff"
import CodeBlockLineNumbers from "@/components/examples/code-block-line-numbers"
import { readThrough } from "./screen-reader"

describe("Code Block, what a screen reader says", () => {
  it("says the file name, the Copy button, then the code as a named group", async () => {
    expect(await readThrough(<CodeBlockDemo />)).toMatchInlineSnapshot(`
      [
        "app/api/invoices/route.ts",
        "button, Copy, not disabled",
        "status",
        "group, app/api/invoices/route.ts",
        "code",
        "export async function GET() {",
        "const invoices = await db.invoice.findMany({ where: { paid: false } })",
        "return Response.json(invoices)",
        "}",
        "end of code",
        "end of group, app/api/invoices/route.ts",
        "status",
      ]
    `)
  })

  it("says the lines of a diff in order, added and removed alike", async () => {
    expect(await readThrough(<CodeBlockDiff />)).toMatchInlineSnapshot(`
      [
        "status",
        "package.json",
        "group, Changes in package.json",
        "code",
        ""dependencies": {",
        ""react": "18.3.1",",
        ""react": "19.2.0",",
        ""next": "16.0.0"",
        "}",
        "end of code",
        "end of group, Changes in package.json",
      ]
    `)
  })

  it("says the code and never the line numbers", async () => {
    expect(await readThrough(<CodeBlockLineNumbers />)).toMatchInlineSnapshot(`
      [
        "status",
        "group, total.js",
        "code",
        "function total(items) {",
        "return items.reduce((sum, item) => sum + item.price, 0)",
        "}",
        "console.log(total(cart))",
        "end of code",
        "end of group, total.js",
      ]
    `)
  })
})
