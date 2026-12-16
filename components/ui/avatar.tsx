"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// A person in one small circle: their photo once it loads, their initials when it
// doesn't, and words behind every status dot. The parts and names match shadcn's,
// so pasted code keeps working; `name`, `shape`, xl, 2xl, the badge's `tone`/`label`
// and the count's `label` are additive.

type AvatarSize = "sm" | "default" | "lg" | "xl" | "2xl"
type AvatarShape = "circle" | "square"

interface AvatarContextValue {
  size: AvatarSize
  name?: string
  /** Set when the avatar is named: the badge puts its words under this id. */
  statusId?: string
  /** aria-hidden: decorative, its name printed beside it. Nothing inside needs a name. */
  decorative?: boolean
}

const AvatarContext = React.createContext<AvatarContextValue>({ size: "default" })

/**
 * Initials from a name: the first grapheme of the first and last word, so an
 * accented letter, an emoji or a CJK character is never cut in half (`name[0]`
 * would split a surrogate pair). "Ada Lovelace" → "AL", "Grace" → "G".
 */
let graphemes: Intl.Segmenter | null | undefined
export function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ""
  const picked = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]]
  // Built once: a Segmenter is costly to create, and a list can hold hundreds of avatars.
  if (graphemes === undefined) {
    graphemes =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : null
  }
  const segmenter = graphemes
  const first = (word: string) =>
    segmenter ? (segmenter.segment(word)[Symbol.iterator]().next().value?.segment ?? "") : (Array.from(word)[0] ?? "")
  return picked.map(first).join("").toLocaleUpperCase()
}

// Square avatars (teams, workspaces, apps) round on the radius scale: 6 · 8 · 12 · 12 · 16.
const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-6 data-[shape=square]:rounded-md",
  default: "size-8 data-[shape=square]:rounded-lg",
  lg: "size-10 data-[shape=square]:rounded-xl",
  xl: "size-12 data-[shape=square]:rounded-xl",
  "2xl": "size-16 data-[shape=square]:rounded-2xl",
}

interface AvatarProps extends AvatarPrimitive.Root.Props {
  /** sm 24 · default 32 · lg 40 (shadcn's) · xl 48 · 2xl 64 (profile headers). */
  size?: AvatarSize
  /** circle for people, square for teams, workspaces and apps. */
  shape?: AvatarShape
  /**
   * The person's name. It names the avatar for screen readers ("Ada Lovelace",
   * never "A L") and gives the fallback its initials. When the name is already
   * printed beside the avatar, add `aria-hidden` so it is not read twice.
   */
  name?: string
}

function Avatar({ className, size = "default", shape = "circle", name, children, ...props }: AvatarProps) {
  const id = React.useId()
  const nameId = `${id}-name`
  const statusId = `${id}-status`
  // With a name the avatar is one image to assistive technology. Its name is
  // two hidden texts, the name and the badge's status, joined by aria-labelledby:
  // both are in the server HTML, so "Ada Lovelace (Online)" is read before any
  // script runs. A missing badge leaves its id unmatched, which the name skips.
  // An aria-label or aria-labelledby passed in wins.
  const labelled = Boolean(name) && !props["aria-label"] && !props["aria-labelledby"]
  const decorative = props["aria-hidden"] === true || props["aria-hidden"] === "true"
  const context = React.useMemo(
    () => ({ size, name, statusId: labelled ? statusId : undefined, decorative }),
    [size, name, labelled, statusId, decorative],
  )

  return (
    <AvatarContext.Provider value={context}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        data-size={size}
        data-shape={shape}
        {...(labelled ? { role: "img", "aria-labelledby": `${nameId} ${statusId}` } : undefined)}
        className={cn(
          // isolate keeps the image and badge z-indices inside the avatar: in a group,
          // the previous photo (z-1) painted over the next avatar's cutout ring.
          "group/avatar relative isolate inline-flex shrink-0 rounded-full align-middle select-none",
          sizeClasses[size],
          // In a group, the cutout ring is the avatar's own, so it holds when each
          // avatar is wrapped in a link or a tooltip trigger, not only as a direct child.
          "in-data-[slot=avatar-group]:ring-2 in-data-[slot=avatar-group]:ring-[var(--avatar-cutout,var(--color-background))]",
          className,
        )}
        {...props}
      >
        {labelled ? (
          <span id={nameId} hidden>
            {name}
          </span>
        ) : null}
        {children}
      </AvatarPrimitive.Root>
    </AvatarContext.Provider>
  )
}

/**
 * The photo. It stays mounted and loads in place (Base UI's `keepMounted`), so
 * `loading="lazy"` and optimised image components work; until it has loaded it is
 * invisible and hidden from screen readers, and the fallback shows. `visibility`,
 * never `display: none`, which would stop a lazy image from ever loading.
 */
function AvatarImage({
  className,
  alt,
  loading = "lazy",
  decoding = "async",
  keepMounted = true,
  onLoadingStatusChange,
  ...props
}: AvatarPrimitive.Image.Props) {
  const { name, decorative } = React.useContext(AvatarContext)
  // Base UI marks a loading photo only once it runs in the browser, so the server HTML
  // cannot tell a photo on its way from one that has arrived. A loaded photo marks
  // itself instead, and the fallback waits for any photo that is not loaded or broken.
  const [loaded, setLoaded] = React.useState(false)
  // Without a name on the avatar, the photo is the only thing that can name it; with
  // no alt, a screen reader reads the file name once it loads. A decorative
  // (aria-hidden) avatar needs no name.
  const unnamed = !name && !decorative && alt === undefined
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && unnamed) {
      console.warn(
        'AvatarImage: give the avatar a `name`, or the image an `alt` (alt="" when the name is printed beside it).',
      )
    }
  }, [unnamed])
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      // With a name on the avatar, the avatar carries the name and the photo adds
      // nothing to say.
      alt={alt ?? (name ? "" : undefined)}
      loading={loading}
      decoding={decoding}
      keepMounted={keepMounted}
      onLoadingStatusChange={(status) => {
        setLoaded(status === "loaded")
        onLoadingStatusChange?.(status)
      }}
      {...(loaded ? { "data-loaded": "" } : {})}
      className={cn(
        "absolute inset-0 z-1 size-full rounded-[inherit] object-cover",
        // The photo's edge, so a white photo on a white card, or a dark one on a dark
        // page, still has one: an outline drawn 1px inside the image in --hairline.
        // (20% of the text colour was tried on a real photo and read heavier; the
        // quieter hairline was kept.) An outline paints over the element's own
        // content (an inset shadow would sit under the photo), follows the radius,
        // and hides with the image while it is loading or broken.
        "outline -outline-offset-1 outline-hairline",
        "data-loading:invisible data-error:invisible",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Lucide's user glyph on its 24 grid: 14 at sm, 16, 20 at xl, 24 at 2xl. The line
 * is 1.5px at 14, 16 and 20, as every glyph in the system, and Lucide's own 2px at 24.
 */
function PersonGlyph({ size }: { size: AvatarSize }) {
  const px = size === "2xl" ? 24 : size === "xl" ? 20 : size === "sm" ? 14 : 16
  const strokeWidth = size === "2xl" ? 2 : size === "xl" ? 1.8 : size === "sm" ? 2.571 : 2.25
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

/**
 * Initials, or a person glyph when there is no name. Styled as the neutral subtle
 * Badge. While a photo is loading the fallback waits 600ms, so a fast photo never
 * flashes letters first; with no photo it shows at once.
 */
function AvatarFallback({ className, children, ...props }: AvatarPrimitive.Fallback.Props) {
  const { size, name } = React.useContext(AvatarContext)
  const initials = name ? getInitials(name) : ""
  const content = children ?? (initials || <PersonGlyph size={size} />)
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "absolute inset-0 flex items-center justify-center rounded-[inherit] font-sans font-medium",
        "bg-secondary text-secondary-foreground inset-ring inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
        // Type roles: caption 12 at sm and default, body-sm 14 at lg, body 16 at xl,
        // h4 20 at 2xl (kept at medium weight by font-medium above).
        "text-caption group-data-[size=lg]/avatar:text-body-sm group-data-[size=xl]/avatar:text-body group-data-[size=2xl]/avatar:text-h4",
        // The 600ms wait, only while a photo is loading: the fallback starts hidden
        // and turns visible after the delay. With no photo the selector never
        // matches and it shows at once. CSS, so it holds from the first paint.
        "group-has-[>[data-slot=avatar-image]:not([data-loaded]):not([data-error])]/avatar:starting:invisible transition-[visibility] duration-0 delay-600",
        // Forced colors drop the fill and the ring (a box-shadow): a system-colour
        // border keeps the circle, as on Badge and Input.
        "forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
      {...props}
    >
      {content}
    </AvatarPrimitive.Fallback>
  )
}

type AvatarBadgeTone = "success" | "warning" | "destructive" | "neutral"

const toneClasses: Record<AvatarBadgeTone, string> = {
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  neutral: "bg-muted-foreground text-background",
}

interface AvatarBadgeProps extends React.ComponentProps<"span"> {
  /** The dot's colour: success (online), warning (away), destructive (busy), neutral (offline). */
  tone?: AvatarBadgeTone
  /**
   * The status in words, e.g. "Online". Colour is never the only signal: with a
   * `name` on the avatar it joins the avatar's name, otherwise it is read here.
   */
  label?: string
  /** bottom (presence: online, away) or top (a notification: "3 unread"). */
  position?: "bottom" | "top"
}

/**
 * A status dot at the end corner (it flips in right-to-left), bottom for presence
 * or top for a notification, cut out of the avatar by a 2px ring in the surface
 * colour. Set `--avatar-cutout` on a card to match it. An icon inside makes it a
 * 16px badge (hidden at sm).
 */
function AvatarBadge({ className, tone, label, position = "bottom", children, ...props }: AvatarBadgeProps) {
  const { statusId } = React.useContext(AvatarContext)

  // Only `label`: an aria-label on this span (no role) is prohibited by ARIA 1.2,
  // so it would not be a way out.
  const unlabelled = !label
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && unlabelled) {
      console.warn('AvatarBadge: give it a `label` (e.g. "Online"); colour alone is not a status.')
    }
  }, [unlabelled])

  return (
    <span
      data-slot="avatar-badge"
      data-position={position}
      className={cn(
        "absolute end-0 z-3 inline-flex items-center justify-center rounded-full select-none",
        position === "top" ? "top-0 has-[svg]:-top-0.5" : "bottom-0 has-[svg]:-bottom-0.5",
        "ring-2 ring-[var(--avatar-cutout,var(--color-background))]",
        tone ? toneClasses[tone] : "bg-primary text-primary-foreground",
        // A quarter of the avatar: 6 · 8 · 10 · 12 · 16.
        "size-1.5 group-data-[size=default]/avatar:size-2 group-data-[size=lg]/avatar:size-2.5 group-data-[size=xl]/avatar:size-3 group-data-[size=2xl]/avatar:size-4",
        // With an icon it grows into a small badge sitting a little outside the edge.
        "has-[svg]:-end-0.5 [&>svg]:size-2.5 [&>svg]:[stroke-width:3.6] [&>svg]:shrink-0",
        "group-data-[size=sm]/avatar:[&>svg]:hidden group-data-[size=default]/avatar:has-[svg]:size-3.5 group-data-[size=lg]/avatar:has-[svg]:size-4",
        "group-data-[size=xl]/avatar:has-[svg]:size-5 group-data-[size=xl]/avatar:[&>svg]:size-3 group-data-[size=xl]/avatar:[&>svg]:[stroke-width:3] group-data-[size=2xl]/avatar:has-[svg]:size-6 group-data-[size=2xl]/avatar:[&>svg]:size-3.5 group-data-[size=2xl]/avatar:[&>svg]:[stroke-width:2.571]",
        // Forced colors would paint the fill as the background and hide the dot.
        "forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
        className,
      )}
      {...props}
    >
      {children}
      {label && statusId ? (
        // Named avatar: hidden text the avatar's aria-labelledby reads after the name.
        <span id={statusId} hidden>
          ({label})
        </span>
      ) : label ? (
        <span className="sr-only">{label}</span>
      ) : null}
    </span>
  )
}

/**
 * Avatars overlapping in a row, each cut out by the surface-colour ring; later ones
 * sit on top. Overlap is as much as the initials allow: 2 · 6 · 8 · 10 · 12. Give the
 * group an `aria-label` ("Shared with") when nothing nearby names it.
 */
function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      role="group"
      className={cn(
        "group/avatar-group flex -space-x-1.5",
        "has-[[data-size=sm]]:-space-x-0.5 has-[[data-size=lg]]:-space-x-2 has-[[data-size=xl]]:-space-x-2.5 has-[[data-size=2xl]]:-space-x-3",
        className,
      )}
      {...props}
    />
  )
}

interface AvatarGroupCountProps extends React.ComponentProps<"span"> {
  /** What the count means, read instead of "+3": e.g. "3 more people". */
  label?: string
}

/** The overflow count, "+3", in the mono font, the same circle as an avatar. */
function AvatarGroupCount({ className, label, children, ...props }: AvatarGroupCountProps) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-full font-mono font-medium tabular-nums",
        "bg-secondary text-secondary-foreground text-caption inset-ring inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
        "ring-2 ring-[var(--avatar-cutout,var(--color-background))]",
        "group-has-[[data-size=sm]]/avatar-group:size-6",
        "group-has-[[data-size=lg]]/avatar-group:size-10 group-has-[[data-size=lg]]/avatar-group:text-body-sm",
        "group-has-[[data-size=xl]]/avatar-group:size-12 group-has-[[data-size=xl]]/avatar-group:text-body",
        "group-has-[[data-size=2xl]]/avatar-group:size-16 group-has-[[data-size=2xl]]/avatar-group:text-h4",
        "[&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25] [&>svg]:shrink-0",
        "forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
      {...props}
    >
      {label ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        children
      )}
    </span>
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount }
export type { AvatarProps, AvatarBadgeProps, AvatarGroupCountProps }
