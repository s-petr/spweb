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
