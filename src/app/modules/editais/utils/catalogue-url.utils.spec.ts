import { convertToParamMap } from '@angular/router'
import { CATALOGUE_PAGE_SIZES as SIZES, DEFAULT_CATALOGUE_PAGE_SIZE as DEFAULT_SIZE, parseCatalogueUrl, toCatalogueQueryParams } from './catalogue-url.utils'

describe('catalogue URL utils', () => {
  it('returns defaults for an empty URL', () => {
    const state = parseCatalogueUrl(convertToParamMap({}), SIZES, DEFAULT_SIZE)

    expect(state).toEqual({
      filters: { search: '', areaIds: [], centerIds: [], academicUnitIds: [], courseIds: [], types: [], statuses: [], year: null, sort: 'recent' },
      page: 1,
      pageSize: DEFAULT_SIZE
    })
  })

  it('parses repeated ids, sort, page, page and page size', () => {
    const state = parseCatalogueUrl(convertToParamMap({ q: 'saúde', area: ['3', '1', '3'], curso: '5', ordem: 'az', pagina: '2', por_pagina: '12' }), SIZES, DEFAULT_SIZE)

    expect(state.filters).toEqual({ search: 'saúde', areaIds: [1, 3], centerIds: [], academicUnitIds: [], courseIds: [5], types: [], statuses: [], year: null, sort: 'alphabetical' })
    expect(state.page).toBe(2)
    expect(state.pageSize).toBe(12)
  })

  it('ignores invalid values and falls back to defaults', () => {
    const state = parseCatalogueUrl(convertToParamMap({ area: ['x', '-1', '0', '2.5', '4'], ordem: 'zz', pagina: '0', por_pagina: '10' }), SIZES, DEFAULT_SIZE)

    expect(state.filters.areaIds).toEqual([4])
    expect(state.filters.sort).toBe('recent')
    expect(state.page).toBe(1)
    expect(state.pageSize).toBe(DEFAULT_SIZE)
  })

  it('does not emit the legacy projeto param', () => {
    const params = toCatalogueQueryParams(parseCatalogueUrl(convertToParamMap({ projeto: '12' }), SIZES, DEFAULT_SIZE), DEFAULT_SIZE)

    expect('projeto' in params).toBeFalse()
  })

  it('omits defaults and empty values when building query params', () => {
    const params = toCatalogueQueryParams(parseCatalogueUrl(convertToParamMap({}), SIZES, DEFAULT_SIZE), DEFAULT_SIZE)

    expect(Object.values(params).every(value => value === null)).toBeTrue()
  })

  it('round trips a populated state', () => {
    const original = parseCatalogueUrl(convertToParamMap({ q: ' teatro ', area: ['1', '2'], centro: '3', unidade: '4', curso: ['5'], ordem: 'az', pagina: '3', por_pagina: '48' }), SIZES, DEFAULT_SIZE)
    const params = toCatalogueQueryParams(original, DEFAULT_SIZE)

    expect(params).toEqual({ q: 'teatro', area: ['1', '2'], centro: ['3'], unidade: ['4'], curso: ['5'], ordem: 'az', pagina: '3', por_pagina: '48', tipo: null, situacao: null, ano: null })
    const urlParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== null))
    expect(parseCatalogueUrl(convertToParamMap(urlParams), SIZES, DEFAULT_SIZE)).toEqual({ ...original, filters: { ...original.filters, search: 'teatro' } })
  })

  it('round trips type, status and year, trimming and deduping', () => {
    const original = parseCatalogueUrl(convertToParamMap({ tipo: ['Pesquisa', ' Ensino ', 'Ensino', ''], situacao: 'Em andamento', ano: '2024' }), SIZES, DEFAULT_SIZE)

    expect(original.filters).toEqual(jasmine.objectContaining({ types: ['Ensino', 'Pesquisa'], statuses: ['Em andamento'], year: 2024 }))
    const params = toCatalogueQueryParams(original, DEFAULT_SIZE)
    expect(params).toEqual(jasmine.objectContaining({ tipo: ['Ensino', 'Pesquisa'], situacao: ['Em andamento'], ano: '2024' }))
    expect(parseCatalogueUrl(convertToParamMap(params), SIZES, DEFAULT_SIZE)).toEqual(original)
  })

  it('ignores invalid years and omits empty type, status and year', () => {
    for (const ano of ['abc', '1800', '2101', '20245']) {
      expect(parseCatalogueUrl(convertToParamMap({ ano }), SIZES, DEFAULT_SIZE).filters.year).toBeNull()
    }
    const params = toCatalogueQueryParams(parseCatalogueUrl(convertToParamMap({}), SIZES, DEFAULT_SIZE), DEFAULT_SIZE)
    expect([params['tipo'], params['situacao'], params['ano']]).toEqual([null, null, null])
  })

  it('omits the page size from the URL when it is the default', () => {
    const params = toCatalogueQueryParams({ ...parseCatalogueUrl(convertToParamMap({}), SIZES, DEFAULT_SIZE), pageSize: 24 }, DEFAULT_SIZE)

    expect(params['por_pagina']).toBeNull()
  })

  it('falls back to the default for legacy page sizes', () => {
    for (const legacy of ['21', '9', '6']) {
      expect(parseCatalogueUrl(convertToParamMap({ por_pagina: legacy }), SIZES, DEFAULT_SIZE).pageSize).toBe(DEFAULT_SIZE)
    }
  })
})
