const MAX_RETURN_URL_LENGTH = 2048

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code < 32 || code === 127) return true
  }
  return false
}

export function sanitizeReturnUrl(value: string | null | undefined): string | null {
  if (!value || value.length > MAX_RETURN_URL_LENGTH) return null
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null
  if (value.includes('\\') || hasControlChar(value)) return null
  if (value.startsWith('/signin')) return null

  try {
    const parsed = new URL(value, 'http://return-url.invalid')
    if (parsed.origin !== 'http://return-url.invalid') return null
  } catch {
    return null
  }

  return value
}
