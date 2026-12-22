import type { Recipe } from "../recipe"

/** How the default theme draws Timeline. What it does is in components/base/timeline.tsx. */
const recipe = {
  "yk-timeline": "m-0 flex min-w-0 list-none p-0 font-sans text-body-sm text-foreground [--timeline-marker:--spacing(5)]",
  "yk-timeline-item": "gap-x-3 gap-y-0.5 pb-6 last:pb-0",
  "yk-timeline-item-horizontal": "group-data-[orientation=horizontal]/timeline:gap-y-1 group-data-[orientation=horizontal]/timeline:pe-4 group-data-[orientation=horizontal]/timeline:pb-0 group-data-[orientation=horizontal]/timeline:last:pe-0",
  "yk-timeline-marker": "rounded-full",
  "yk-timeline-marker-horizontal": "group-data-[orientation=horizontal]/timeline:mb-1",
  "yk-timeline-marker-surface": "bg-muted text-foreground group-data-[status=current]/timeline-item:bg-foreground group-data-[status=current]/timeline-item:text-background group-data-[status=upcoming]/timeline-item:text-muted-foreground",
  "yk-timeline-marker-icon": "[&_svg]:size-3 [&_svg]:shrink-0 [&_svg]:[stroke-width:3]",
  "yk-timeline-dot": "size-2 rounded-full bg-muted-foreground",
  "yk-timeline-dot-surface": [
    "group-data-[status=complete]/timeline-item:bg-foreground group-data-[status=current]/timeline-item:bg-foreground group-data-[status=current]/timeline-item:ring-4 group-data-[status=current]/timeline-item:ring-foreground/15",
    "group-data-[status=upcoming]/timeline-item:border-[1.5px] group-data-[status=upcoming]/timeline-item:border-input group-data-[status=upcoming]/timeline-item:bg-background",
  ],
  "yk-timeline-connector": "bg-border",
  "yk-timeline-connector-size": "w-px",
  "yk-timeline-connector-horizontal": "group-data-[orientation=horizontal]/timeline:h-px",
  "yk-timeline-title": "leading-5 font-medium group-data-[status=upcoming]/timeline-item:text-muted-foreground",
  "yk-timeline-time": "text-caption text-muted-foreground",
  "yk-timeline-description": "text-muted-foreground [&_a]:rounded-xs [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4",
} satisfies Recipe

export default recipe
