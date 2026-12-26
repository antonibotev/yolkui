import { BarList } from "@/components/ui/bar-list"

const data = [
  { step: "Opened the page", people: 4200 },
  { step: "Filled in the form", people: 2350 },
  { step: "Confirmed the email", people: 1980 },
  { step: "Made a project", people: 870 },
]

/** sortOrder="none" keeps the order of the data, here the steps of a sign-up. color takes any CSS color. */
export default function BarListOrder() {
  return (
    <div className="w-full max-w-xl">
      <BarList sortOrder="none" color="var(--chart-2)" data={data} index="step" category="people" title="People at each step of the sign-up" />
    </div>
  )
}
