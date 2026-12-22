"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

const codeBlockVariants = cva(
  [
    "group/code-block relative flex w-full min-w-0 flex-col overflow-hidden yk-code-block",
    "yk-code-block-surface forced-colors:border forced-colors:border-[CanvasText]",
    // The code takes the keyboard's focus so it can scroll; the whole block shows it.
    "outline-none has-[>[data-slot=code-block-content]:focus-visible]:outline-2 has-[>[data-slot=code-block-content]:focus-visible]:-outline-offset-1 has-[>[data-slot=code-block-content]:focus-visible]:outline-solid",
    "yk-code-block-small",
  ],
  {
    variants: {
      variant: {
        default: "yk-code-block-variant-default outline-ring",
        destructive: "yk-code-block-variant-destructive outline-destructive yk-code-block-variant-destructive-surface",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type CodeBlockProps = React.ComponentProps<"div"> &
  VariantProps<typeof codeBlockVariants> & {
    /** `sm` is tighter with 12px text, for tool output and logs. */
    size?: "default" | "sm"
  }

/**
 * Code, terminal output, a log or a diff in a frame. It colors nothing by itself:
 * CodeBlockContent takes plain text, or lines you built with a highlighter.
 *
 * With a header the copy button sits in it. Without one, put CodeBlockActions
 * straight inside CodeBlock and they float over the first line.
 */
function CodeBlock({ className, variant = "default", size = "default", ...props }: CodeBlockProps) {
  return <div data-slot="code-block" data-variant={variant} data-size={size} className={cn(codeBlockVariants({ variant }), className)} {...props} />
}

/** The bar above the code: a title at the start, actions at the end. It follows the page's direction. */
function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        "relative flex yk-code-block-header *:has-[>[data-slot=code-block-title]]:min-w-0",
        // The line under the bar lies over its last pixel and is no border: a border
        // would take 1px from the 40, and a button would sit nearer the top than the end.
        "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 yk-code-block-header-after forced-colors:after:bg-[CanvasText]",
        "yk-code-block-header-surface",
        className,
      )}
      {...props}
    />
  )
}

/** What the code is: a file's name, "Terminal". A long one is cut with an ellipsis. Wrap it in a link to point at the file. */
function CodeBlockTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "min-w-0 truncate yk-code-block-title",
        "[&_svg]:pointer-events-none yk-code-block-title-icon",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The buttons for the code. In the header they sit at its end. Straight inside
 * CodeBlock they float at the top end and show when the pointer is over the block
 * or focus is inside it; a touch screen always shows them.
 */
function CodeBlockActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn(
        "ms-auto yk-code-block-actions",
        "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10 yk-code-block-actions-offset",
        // The fill keeps a long line from showing through the buttons.
        "yk-code-block-actions-surface",
        "[[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
        "group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:end-1 group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:top-1",
        className,
      )}
      {...props}
    />
  )
}

type CodeBlockCopyButtonProps = React.ComponentProps<typeof Button> & {
  /** The text to copy: the code as it is, without line numbers or diff marks. */
  value: string
}

/**
 * Copies `value`. For two seconds the icon is a check and a screen reader hears
 * "Copied", or that it failed. The button keeps one name, so focus never lands
 * on a control that renamed itself.
 */
function CodeBlockCopyButton({ value, variant = "ghost", size = "icon-xs", className, onClick, children, ...props }: CodeBlockCopyButtonProps) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")

  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 2000)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        {...(state === "copied" && { "data-copied": "" })}
        variant={variant}
        size={size}
        aria-label="Copy"
        className={cn("yk-code-block-copy-button", className)}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          // No clipboard on an insecure page or in an old browser: say so, never throw.
          Promise.resolve()
            .then(() => navigator.clipboard.writeText(value))
            .then(
              () => setState("copied"),
              () => setState("failed"),
            )
        }}
        {...props}
      >
        {children ??
          (state === "copied" ? (
            // Lucide "check"
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.571} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            // Lucide "copy"
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.571} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          ))}
      </Button>
      <span role="status" data-slot="code-block-copy-status" className="sr-only">
        {state === "copied" ? "Copied" : state === "failed" ? "Could not copy. Select the text and copy it instead." : ""}
      </span>
    </>
  )
}

type CodeBlockContentProps = React.ComponentProps<"pre"> & {
  /** Wraps long lines, for output and error messages. By default a long line scrolls. */
  wrap?: boolean
  /** Numbers the lines. A string is split into lines; a selection never copies the numbers. */
  lineNumbers?: boolean
  /** The number of the first line, for a piece from the middle of a file. */
  startLine?: number
}

/**
 * The code. A string stays one text node, so output that streams in costs little.
 * Pass CodeBlockLine children for a diff, a highlighted line or colored tokens.
 *
 * Code reads left to right on a page of either direction. The box takes focus
 * (it scrolls with the arrow keys). Give it a name with aria-label or
 * aria-labelledby, and it becomes a group a screen reader announces by that name.
 *
 * The --shiki-* variables point at the theme's tokens: lines from Shiki's CSS
 * variables theme take these colors in light and dark with nothing more to set.
 */
function CodeBlockContent({ className, children, style, wrap = false, lineNumbers = false, startLine = 1, ...props }: CodeBlockContentProps) {
  return (
    <pre
      data-slot="code-block-content"
      {...(wrap && { "data-wrap": "" })}
      {...(lineNumbers && { "data-numbered": "" })}
      dir="ltr"
      tabIndex={0}
      // A pre has no role of its own, and a screen reader reads a name only on a role.
      {...((props["aria-label"] || props["aria-labelledby"]) && { role: "group" })}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        "min-h-0 min-w-0 overflow-auto yk-code-block-content outline-none",
        "yk-code-block-content-small",
        "data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        "yk-code-block-content-syntax",
        className,
      )}
      {...props}
    >
      <code data-slot="code-block-code" className="grid yk-code-block-code content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0">
        {lineNumbers && typeof children === "string"
          ? children
              .replace(/\n$/, "")
              .split("\n")
              .map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
          : children}
      </code>
    </pre>
  )
}

const codeBlockLineVariants = cva(
  [
    // The line reaches both edges of the block, so its fill does too.
    "relative yk-code-block-line",
    "in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid yk-code-block-line-numbered",
    // CSS draws the number, so a selection leaves it out; the empty alternative keeps a screen reader from reading it.
    "yk-code-block-line-before before:select-none in-data-numbered:before:content-[counter(line)] in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
    "after:absolute after:start-1 after:top-0 after:select-none",
    // Forced colors drops the fills: a line at the start keeps the mark.
    "forced-colors:border-s-2 forced-colors:border-transparent",
  ],
  {
    variants: {
      variant: {
        default: "",
        highlighted: "yk-code-block-line-variant-highlighted forced-colors:border-[Highlight]",
        added: "yk-code-block-line-variant-added after:content-['+'] forced-colors:border-[CanvasText]",
        removed: "yk-code-block-line-variant-removed after:content-['−'] forced-colors:border-[CanvasText]",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type CodeBlockLineProps = React.ComponentProps<"span"> & VariantProps<typeof codeBlockLineVariants>

/**
 * One line of code. `highlighted` fills it; `added` and `removed` fill it and put
 * a + or a − at its start, so the color is not the only sign.
 */
function CodeBlockLine({ className, variant = "default", children, ...props }: CodeBlockLineProps) {
  // An empty line holds a newline, so a copied selection keeps its blank lines.
  const empty = children === undefined || children === null || children === "" || (Array.isArray(children) && children.length === 0)
  return (
    <span data-slot="code-block-line" data-variant={variant} className={cn(codeBlockLineVariants({ variant }), className)} {...props}>
      <span data-slot="code-block-line-content" className="min-w-0">
        {empty ? "\n" : children}
      </span>
    </span>
  )
}

/** The bar under the code, for a "Show more" button or a note. */
function CodeBlockFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        "flex yk-code-block-footer",
        "yk-code-block-footer-surface",
        className,
      )}
      {...props}
    />
  )
}

export { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle }
