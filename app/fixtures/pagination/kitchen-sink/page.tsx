import { Suspense } from "react"
import { PaginationKitchenSink } from "./kitchen-sink"

export default function Page() {
  return (
    <Suspense>
      <PaginationKitchenSink />
    </Suspense>
  )
}
