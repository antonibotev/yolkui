import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

export default function SliderDemo() {
  return (
    <Slider defaultValue={[40]} className="max-w-sm">
      <SliderLabel>Volume</SliderLabel>
      <SliderValue />
    </Slider>
  )
}
