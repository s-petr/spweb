export function detectJs(input: string) {
  if (
    /^(?:export|import|const|let|var|function|class|async|await|return|throw|new|if|for|while|switch|try)\b(?!:)/.test(
      input
    )
  )
    return 85
  if (/^(?:\/\/|\/\*|#!|['"`(\[{!~])/.test(input)) return 40
  if (/^[\w$]+\s*(?:[.(=+*/;\[&|<>]|\?\.|-(?!>))/.test(input)) return 55
  if (/^<\w+\b[^>]*\b(?:className|onClick)=|^<>/.test(input)) return 94
  return 0
}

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
