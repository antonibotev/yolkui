import { Slider } from "@/components/ui/slider"

/** orientation="vertical" stands the track up; give it a height. */
export default function SliderVertical() {
  return (
    <div className="flex h-44 gap-8">
      <Slider orientation="vertical" defaultValue={[60]} aria-label="Bass" />
      <Slider orientation="vertical" defaultValue={[40]} aria-label="Treble" />
    </div>
  )
}
