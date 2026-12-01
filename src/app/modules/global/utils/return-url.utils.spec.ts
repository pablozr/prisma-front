import { sanitizeReturnUrl } from './return-url.utils'

describe('sanitizeReturnUrl', () => {
  it('aceita caminhos internos', () => {
    expect(sanitizeReturnUrl('/catalogo?q=saude&area=1')).toBe('/catalogo?q=saude&area=1')
    expect(sanitizeReturnUrl('/my-projects')).toBe('/my-projects')
  })

  it('rejeita valores inseguros ou inválidos', () => {
    const invalid: Array<string | null | undefined> = [
      'https://evil.com',
      '//evil.com',
      '/\\evil.com',
      'javascript:alert(1)',
      '/signin?x',
      'catalogo',
      '',
      null,
      undefined,
      '/a\n',
      '/' + 'a'.repeat(2048)
    ]
    for (const value of invalid) {
      expect(sanitizeReturnUrl(value)).withContext(String(value)).toBeNull()
    }
  })
})
