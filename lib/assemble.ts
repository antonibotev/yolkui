import ts from "typescript"

interface Entry {
  /** The comment lines above the name, without their indent. */
  comments: string[]
  value: ts.Expression
  indent: number
  file: ts.SourceFile
}

const isLiteral = (node: ts.Node): node is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral =>
  ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)

function parse(source: string, name: string) {
  return ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
}

function indentOf(file: ts.SourceFile, position: number) {
  const line = file.text.slice(file.text.lastIndexOf("\n", position - 1) + 1)
  return line.length - line.trimStart().length
}

/** Every line but the first moves from one indent to another. */
function reindent(text: string, from: number, to: number) {
  return text
    .split("\n")
    .map((line, index) => (index === 0 || !line.trim() ? line : " ".repeat(to) + line.slice(from)))
    .join("\n")
}

/** The entries of a recipe file. This reads it as text, so the comments come along. */
function readRecipe(source: string, name: string) {
  const file = parse(source, name)
  const entries = new Map<string, Entry>()
  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) && isLiteral(node.name) && node.name.text.startsWith("yk-")) {
      if (entries.has(node.name.text)) throw new Error(`${name}: "${node.name.text}" is there twice`)
      const comments = (ts.getLeadingCommentRanges(source, node.getFullStart()) ?? []).map((range) =>
        source.slice(range.pos, range.end),
      )
      entries.set(node.name.text, { comments, value: node.initializer, indent: indentOf(file, node.getStart()), file })
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return entries
}

const NAME = /(?<=^|\s)yk-[\w-]+(?=\s|$)/g

/** The names of a base component, in the order of the file. */
export function namesOf(base: string) {
  const names: string[] = []
  const visit = (node: ts.Node): void => {
    if (isLiteral(node)) names.push(...(node.text.match(NAME) ?? []))
    ts.forEachChild(node, visit)
  }
  visit(parse(base, "base.tsx"))
  return names
}

/** The classes of an entry as one line, without the quotes. */
function classesOf(value: ts.Expression, key: string): string {
  if (isLiteral(value)) return value.getText().slice(1, -1)
  if (ts.isArrayLiteralExpression(value)) return value.elements.map((element) => classesOf(element, key)).join(" ")
  throw new Error(`"${key}" holds something that is not a string of classes`)
}

/**
 * Puts a component together: each `yk-` name in the base gives way to the classes of the
 * first recipe that has it. A theme passes its own recipe and then the default's. A name can
 * stand alone or among classes that stay in the base ("inline-flex yk-kbd select-none").
 */
export function assemble(base: string, recipes: { name: string; source: string }[]) {
  const file = parse(base, "base.tsx")
  const read = recipes.map(({ name, source }) => ({ name, entries: readRecipe(source, name) }))
  const known = new Set(namesOf(base))
  for (const { name, entries } of read) {
    for (const key of entries.keys()) if (!known.has(key)) throw new Error(`${name}: the component has no "${key}"`)
  }

  const edits: { start: number; end: number; text: string }[] = []
  const visit = (node: ts.Node): void => {
    if (!isLiteral(node) || !node.text.match(NAME)) return ts.forEachChild(node, visit)
    const find = (key: string) => {
      const found = read.map(({ entries }) => entries.get(key)).find(Boolean)
      if (!found) throw new Error(`No recipe has "${key}"`)
      return found
    }

    // Among classes of the base, a name gives way inside the string.
    if (/\s/.test(node.text)) {
      const text = node.getText().replace(/(?<=^.|\s)yk-[\w-]+(?=\s|.$)/g, (key) => classesOf(find(key).value, key))
      edits.push({ start: node.getStart(), end: node.getEnd(), text })
      return
    }

    const entry = find(node.text)
    const to = indentOf(file, node.getStart())
    const { value } = entry

    // Among other classes in a list or in cn(), the entry's own list opens up into it.
    const inList = ts.isArrayLiteralExpression(node.parent) || ts.isCallExpression(node.parent)
    if (inList && ts.isArrayLiteralExpression(value)) {
      const inner = entry.file.text.slice(value.getStart() + 1, value.getEnd() - 1).trim().replace(/,$/, "")
      edits.push({ start: node.getStart(), end: node.getEnd(), text: reindent(inner, entry.indent + 2, to) })
      return
    }
    edits.push({ start: node.getStart(), end: node.getEnd(), text: reindent(value.getText(), entry.indent, to) })
    if (entry.comments.length && ts.isPropertyAssignment(node.parent)) {
      const start = node.parent.getStart()
      edits.push({ start, end: start, text: entry.comments.map((line) => `${line}\n${" ".repeat(to)}`).join("") })
    }
  }
  visit(file)

  return edits
    .sort((a, b) => b.start - a.start)
    .reduce((text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end), base)
}
