function browserSupportsSelector(selector: string) {
  return globalThis.CSS?.supports(`selector(${selector})`) ?? true
}

export function detectCss(
  input: string,
  supportsSelector = browserSupportsSelector
) {
  const start = input.replace(/^(?:\/\*[\s\S]*?\*\/\s*)+/, '')
  if (
    /^@(media|supports|font-face|keyframes|layer|import|charset|container|scope|property|page|namespace|counter-style)\b/i.test(
      start
    )
  )
    return 95

  const rule = /^([^{};]+)\{\s*(?:[\w-]+\s*:|\/\*|[@&.#:\[}])/.exec(start)
  if (!rule) return 0
  const selector = rule[1].trim()
  if (!/^[.#:*\[a-z]/i.test(selector)) return 0
  if (
    /^(?:const|let|var|interface|type|function|class|export)\s/.test(selector)
  )
    return 0

  const selectors = selector.includes('(') ? [selector] : selector.split(',')
  return selectors.every((part) => supportsSelector(part.trim())) ? 90 : 0
}
