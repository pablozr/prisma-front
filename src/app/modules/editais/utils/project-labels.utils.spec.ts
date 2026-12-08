import { displayTitle, distinctText, excerpt, sameText } from './project-labels.utils'

describe('displayTitle', () => {
  it('strips leading and trailing junk', () => {
    expect(displayTitle(': Estratégia na Capacitação do Aluno')).toBe('Estratégia na Capacitação do Aluno')
    expect(displayTitle('- Projeto X')).toBe('Projeto X')
  })

  it('converts all-caps titles to sentence case keeping acronyms and roman numerals', () => {
    expect(displayTitle('A DINÂMICA DO ENSAIO COMO METODOLOGIA')).toBe('A dinâmica do ensaio como metodologia')
    expect(displayTitle('EXTENSÃO NA UNIRIO E NO SUS')).toBe('Extensão na UNIRIO e no SUS')
    expect(displayTitle('SEMANA DE ENFERMAGEM II')).toBe('Semana de enfermagem II')
    expect(displayTitle('DIREITO CIVIL E SOCIEDADE')).toBe('Direito civil e sociedade')
    expect(displayTitle('COVID-19 E EDUCAÇÃO BÁSICA')).toBe('COVID-19 e educação básica')
  })

  it('leaves short or mixed-case titles untouched', () => {
    expect(displayTitle('PET SAÚDE')).toBe('PET SAÚDE')
    expect(displayTitle('Estudo de Caso na UNIRIO')).toBe('Estudo de Caso na UNIRIO')
  })

  it('collapses spaces, capitalizes the first letter and handles empty input', () => {
    expect(displayTitle('  vários   espaços ')).toBe('Vários espaços')
    expect(displayTitle(null)).toBe('Projeto sem título')
    expect(displayTitle('  :: ')).toBe('Projeto sem título')
  })
})

describe('excerpt', () => {
  it('returns short text as is', () => {
    expect(excerpt('Texto curto.')).toBe('Texto curto.')
  })

  it('prefers the first sentence when it fits', () => {
    const first = 'Esta é a primeira frase do resumo do projeto de extensão.'
    expect(excerpt(`${first} ${'Segunda frase muito longa. '.repeat(15)}`)).toBe(first)
  })

  it('cuts long text without punctuation at a word boundary with an ellipsis', () => {
    const result = excerpt('palavra '.repeat(80))
    expect(result.length).toBeLessThanOrEqual(241)
    expect(result.endsWith('…')).toBeTrue()
    expect(result.endsWith(' …')).toBeFalse()
  })

  it('returns empty for null', () => {
    expect(excerpt(null)).toBe('')
  })
})

describe('sameText', () => {
  it('ignores case, accents, trailing punctuation, extra spaces and leading junk', () => {
    expect(sameText('MONITORIA DE CÁLCULO I.', 'Monitoria de calculo i')).toBeTrue()
    expect(sameText('Projeto   de  teste', 'Projeto de teste')).toBeTrue()
    expect(sameText(': Projeto de teste', 'Projeto de teste')).toBeTrue()
  })

  it('is false for different or empty text', () => {
    expect(sameText('Projeto A', 'Projeto B')).toBeFalse()
    expect(sameText('', '')).toBeFalse()
    expect(sameText(null, 'x')).toBeFalse()
  })
})

describe('distinctText', () => {
  it('returns the first non-empty candidate that differs from the excluded texts', () => {
    expect(distinctText(['Título', 'Resumo'], 'titulo')).toBe('Resumo')
    expect(distinctText(['Resumo'], 'Outro')).toBe('Resumo')
  })

  it('returns empty when nothing qualifies', () => {
    expect(distinctText([null, ''], 'x')).toBe('')
    expect(distinctText(['Título.'], 'titulo')).toBe('')
  })
})
