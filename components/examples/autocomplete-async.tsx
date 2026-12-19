"use client"

import * as React from "react"

import { Autocomplete, AutocompleteContent, AutocompleteInput, AutocompleteItem, AutocompleteList, AutocompleteStatus } from "@/components/ui/autocomplete"
import { Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

const films = ["Arrival", "Blade Runner", "Blade Runner 2049", "Contact", "Dune", "Gravity", "Interstellar", "Moon", "Solaris", "The Martian"]

/** Stands in for a request: the films that hold the text, 400ms later. */
function search(query: string) {
  return new Promise<string[]>((resolve) => {
    window.setTimeout(() => resolve(films.filter((film) => film.toLowerCase().includes(query.toLowerCase()))), 400)
  })
}

/**
 * The page searches as the text changes: filter={null} leaves the items as the
 * request returned them, and AutocompleteStatus says what is going on, which a
 * screen reader hears.
 */
export default function AutocompleteAsync() {
  const [value, setValue] = React.useState("")
  const [results, setResults] = React.useState<string[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!value) return
    let current = true
    search(value).then((found) => {
      if (!current) return
      setResults(found)
      setLoading(false)
    })
    return () => {
      current = false
    }
  }, [value])

  const items = value ? results : []
  const status = !value ? null : loading ? "Searching…" : items.length === 0 ? `No film matches "${value}".` : `${items.length} ${items.length === 1 ? "film" : "films"}`

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Film</FieldLabel>
      <Autocomplete
        items={items}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setLoading(next !== "")
        }}
        filter={null}
      >
        <AutocompleteInput placeholder="Search films" />
        <AutocompleteContent>
          <AutocompleteStatus>
            {loading ? <Spinner aria-hidden="true" /> : null}
            {status}
          </AutocompleteStatus>
          <AutocompleteList>
            {(film: string) => (
              <AutocompleteItem key={film} value={film}>
                {film}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  )
}
