export function detectTs(input: string) {
  const declaration = input.replace(/^export\s+/, '')
  if (
    /^(?:declare|interface|enum|type|abstract\s+class|import\s+type)\s+[\w$]/.test(
      declaration
    )
  )
    return 95
  if (/^(?:const|let|var)\s+[\w$]+\s*:/.test(declaration)) return 95

  const expression = declaration.replace(
    /^(?:(?:const|let|var)\s+[\w$]+\s*=\s*|function\s+)/,
    ''
  )
  if (/^[\w$.]+<[\w$.,<> |]+>\s*\(/.test(expression)) return 90
  if (/^[\w$.()\[\]{}]+\s+(?:as|satisfies)\s+[\w$]+\s*;?$/.test(expression))
    return 90
  return 0
}
