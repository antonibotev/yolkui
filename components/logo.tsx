import { cn } from "@/lib/utils";

interface YolkMarkProps {
  className?: string;
  /** Accessible name. Omit when the mark sits next to the "YolkUI" wordmark. */
  label?: string;
}

/**
 * The Yolk mark: a squircle in the brand colour with a white highlight.
 * The fill reads --brand, so it follows the token; app/icon.svg is the same
 * shape with the colour flattened, since a favicon cannot read CSS variables.
 */
export function YolkMark({ className, label }: YolkMarkProps) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={cn("size-8", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path
        d="M129.231 0H110.769C49.593 0 0 49.593 0 110.769V129.231C0 190.407 49.593 240 110.769 240H129.231C190.407 240 240 190.407 240 129.231V110.769C240 49.593 190.407 0 129.231 0Z"
        className="fill-brand"
      />
      <path
        d="M120.006 18.462C130.202 18.462 138.467 26.727 138.467 36.923C138.467 46.391 131.34 54.194 122.159 55.261L120.006 55.385C111.389 55.385 103.038 57.063 95.278 60.28C87.445 63.528 80.32 68.306 74.316 74.31C68.311 80.315 63.533 87.439 60.285 95.272C56.38 104.691 45.579 109.16 36.16 105.254C26.742 101.349 22.273 90.548 26.178 81.129C31.289 68.805 38.79 57.619 48.207 48.202C57.624 38.785 68.81 31.284 81.135 26.173C93.359 21.104 106.514 18.462 120.006 18.462Z"
        fill="#ffffff"
      />
    </svg>
  );
}
