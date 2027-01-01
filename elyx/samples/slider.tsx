import type { ReactNode } from "react"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

const sizes = ["Small", "Medium", "Large"]

const samples: Record<string, ReactNode> = {
  single: (
    <Slider defaultValue={[40]} className="w-80">
      <SliderLabel>Volume</SliderLabel>
      <SliderValue />
    </Slider>
  ),
  range: (
    <Slider
      defaultValue={[20, 70]}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      getAriaLabel={(index) => (index === 0 ? "Minimum price" : "Maximum price")}
      className="w-80"
    >
      <SliderLabel>Price</SliderLabel>
      {/* Elyx writes cents whatever the format asks for. */}
      <SliderValue>{(_, values) => values.map((value) => `$${value}`).join(" – ")}</SliderValue>
    </Slider>
  ),
  marks: (
    <Slider defaultValue={[50]} step={25} marks={[0, 25, 50, 75, 100]} className="w-80">
      <SliderLabel>Opacity</SliderLabel>
      <SliderValue />
    </Slider>
  ),
  "mark-labels": (
    <Slider defaultValue={[1]} min={0} max={2} marks={sizes.map((label, value) => ({ value, label }))} className="w-80">
      <SliderLabel>Text size</SliderLabel>
      <SliderValue>{(_, values) => sizes[values[0]]}</SliderValue>
    </Slider>
  ),
  field: (
    <Field className="w-80">
      <Slider defaultValue={[30]} min={5} max={120} step={5}>
        <FieldLabel>Session timeout</FieldLabel>
        <SliderValue>{(formatted) => `${formatted} min`}</SliderValue>
      </Slider>
      <FieldDescription>Minutes of inactivity before you are signed out.</FieldDescription>
    </Field>
  ),
  vertical: (
    <div className="flex h-40 gap-8">
      <Slider orientation="vertical" defaultValue={[60]} aria-label="Bass" />
      <Slider orientation="vertical" defaultValue={[40]} aria-label="Treble" />
    </div>
  ),
  rest: <Slider defaultValue={[40]} aria-label="Volume" className="w-80" />,
  invalid: (
    <Field invalid className="w-80">
      <Slider defaultValue={[40]} aria-label="Volume" />
    </Field>
  ),
  disabled: (
    <Slider defaultValue={[6]} max={24} disabled className="w-80">
      <SliderLabel>Backup frequency</SliderLabel>
      <SliderValue>{(formatted) => `every ${formatted} h`}</SliderValue>
    </Slider>
  ),
}

export function SliderSample({ sample = "single" }: { sample?: string }) {
  return samples[sample]
}
