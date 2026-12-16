"use client"

import * as React from "react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map((label) => ({ label, value: label.toLowerCase() }))

function Fruit({ name, label, ...props }: { name: string; label: string; defaultValue?: string; multiple?: boolean; readOnly?: boolean }) {
  return (
    <Select items={fruits} name={name} {...(props as object)}>
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        {fruits.map((fruit) => (
          <SelectItem key={fruit.value} value={fruit.value}>
            {fruit.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** A form the browser really submits, and a select at the bottom of the screen. */
export function SelectFixture() {
  const [sent, setSent] = React.useState<string>("")
  return (
    <div className="flex flex-col gap-8">
      <form
        className="flex flex-col items-start gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSent([...data.entries()].map(([key, value]) => `${key}=${value}`).join("&"))
        }}
      >
        <Fruit name="single" label="Single" defaultValue="banana" />
        <Fruit name="several" label="Several" multiple />
        <Fruit name="kept" label="Kept" defaultValue="grapes" readOnly />
        <button type="submit">Send</button>
        <output aria-label="Sent">{sent}</output>
      </form>
      <div className="flex h-[calc(100vh-4rem)] items-end">
        <Fruit name="edge" label="At the bottom" defaultValue="apple" />
      </div>
    </div>
  )
}
