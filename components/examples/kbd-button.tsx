import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

/** Inside a button the cap is an outline in the label's colour, on every variant. */
export default function KbdButton() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline">
        Accept <Kbd>Enter</Kbd>
      </Button>
      <Button variant="secondary">
        Cancel <Kbd>Esc</Kbd>
      </Button>
      <Button>
        Send{" "}
        <Kbd>
          <span aria-hidden="true">⌘↵</span>
          <span className="sr-only">Command Enter</span>
        </Kbd>
      </Button>
    </div>
  )
}
