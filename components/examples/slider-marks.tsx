import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

/** step makes the thumb snap; marks draw the stops under the track. */
export default function SliderMarks() {
  return (
    <Slider defaultValue={[50]} step={25} marks={[0, 25, 50, 75, 100]} className="max-w-sm">
      <SliderLabel>Opacity</SliderLabel>
      <SliderValue />
    </Slider>
  )
}
