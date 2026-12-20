"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

const codeBlockVariants = cva(
  [
    "group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-lg bg-card font-sans text-code",
    "ring-1 forced-colors:border forced-colors:border-[CanvasText]",
    // The code takes the keyboard's focus so it can scroll; the whole block shows it.
    "outline-none has-[>[data-slot=code-block-content]:focus-visible]:outline-2 has-[>[data-slot=code-block-content]:focus-visible]:-outline-offset-1 has-[>[data-slot=code-block-content]:focus-visible]:outline-solid",
    "data-[size=sm]:text-caption",
  ],
  {
    variants: {
      variant: {
        default: "text-card-foreground ring-hairline outline-ring",
        destructive: "text-destructive ring-destructive/30 outline-destructive dark:ring-destructive/40",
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
        "relative flex h-10 min-w-0 shrink-0 items-center gap-2 px-4 text-muted-foreground *:has-[>[data-slot=code-block-title]]:min-w-0",
        // The line under the bar lies over its last pixel and is no border: a border
        // would take 1px from the 40, and a button would sit nearer the top than the end.
        "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border forced-colors:after:bg-[CanvasText]",
        "group-data-[size=sm]/code-block:h-8 group-data-[size=sm]/code-block:px-3",
        "group-data-[variant=destructive]/code-block:text-destructive group-data-[variant=destructive]/code-block:after:bg-destructive/30",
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
        "min-w-0 truncate font-mono text-caption",
        "[&_svg]:pointer-events-none [&_svg]:me-2 [&_svg]:inline-block [&_svg]:align-middle [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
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
        "ms-auto -me-2.5 flex shrink-0 items-center gap-1",
        "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:m-0",
        // The fill keeps a long line from showing through the buttons.
        "[[data-slot=code-block]>&]:rounded-md [[data-slot=code-block]>&]:bg-card",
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
        className={cn("text-muted-foreground group-data-[variant=destructive]/code-block:text-destructive", className)}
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
        "min-h-0 min-w-0 overflow-auto px-4 py-3 text-start font-mono leading-6 outline-none",
        "group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:leading-5",
        "data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        "[--shiki-foreground:var(--card-foreground)] [--shiki-token-comment:var(--muted-foreground)] [--shiki-token-constant:var(--info)] [--shiki-token-function:var(--info)] [--shiki-token-keyword:var(--destructive)] [--shiki-token-link:var(--info)] [--shiki-token-parameter:var(--card-foreground)] [--shiki-token-punctuation:var(--card-foreground)] [--shiki-token-string:var(--success)] [--shiki-token-string-expression:var(--success)]",
        className,
      )}
      {...props}
    >
      <code data-slot="code-block-code" className="grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0">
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
    "relative -mx-4 block min-h-lh px-4 group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3",
    "in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-4 in-data-numbered:[counter-increment:line]",
    // CSS draws the number, so a selection leaves it out; the empty alternative keeps a screen reader from reading it.
    "before:min-w-[2ch] before:text-end before:text-muted-foreground before:select-none in-data-numbered:before:content-[counter(line)] in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
    "after:absolute after:start-1 after:top-0 after:select-none",
    // Forced colors drops the fills: a line at the start keeps the mark.
    "forced-colors:border-s-2 forced-colors:border-transparent",
  ],
  {
    variants: {
      variant: {
        default: "",
        highlighted: "bg-muted forced-colors:border-[Highlight]",
        added: "bg-success-subtle after:text-success-subtle-foreground after:content-['+'] forced-colors:border-[CanvasText]",
        removed: "bg-destructive-subtle after:text-destructive-subtle-foreground after:content-['−'] forced-colors:border-[CanvasText]",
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
        "flex min-h-10 min-w-0 shrink-0 items-center gap-2 border-t border-border px-4 py-1.5 text-caption text-muted-foreground",
        "group-data-[size=sm]/code-block:min-h-8 group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-1",
        "group-data-[variant=destructive]/code-block:border-destructive/30",
        className,
      )}
      {...props}
    />
  )
}

export { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle }
