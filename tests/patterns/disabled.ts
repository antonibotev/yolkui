// Disabled as a person meets it: native disabled, or aria-disabled (our controls stay focusable).
const isDisabledElement = (el: Element) => el.matches(":disabled") || el.getAttribute("aria-disabled") === "true"

export { isDisabledElement }
