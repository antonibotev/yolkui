import axe from "axe-core"
import { expect } from "vitest"

/**
 * Runs axe on a rendered tree. Colour contrast is off: jsdom does no layout or
 * colour computation, so that rule cannot run here. Contrast is checked against
 * the token pairs in app/globals.css instead.
 */
export async function expectNoA11yViolations(container: Element) {
  const result = await axe.run(container, { rules: { "color-contrast": { enabled: false } } })
  expect(result.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
}
