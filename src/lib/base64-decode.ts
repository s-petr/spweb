export const base64Decode = (input: string) => {
  const bytes = Uint8Array.from(atob(input), (char) => char.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

export const tryBase64Decode = (input: string) => {
  try {
    return base64Decode(input)
  } catch {
    return input
  }
}
