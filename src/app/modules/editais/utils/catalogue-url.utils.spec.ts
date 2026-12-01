import { convertToParamMap } from '@angular/router'
import { parseCatalogueUrl, toCatalogueQueryParams } from './catalogue-url.utils'

const SIZES = [3, 6, 9, 21]

describe('catalogue URL utils', () => {
  it('returns defaults for an empty URL', () => {
    const state = parseCatalogueUrl(convertToParamMap({}), SIZES, 9)

    expect(state).toEqual({
      filters: { search: '', areaIds: [], centerIds: [], academicUnitIds: [], courseIds: [], sort: 'recent' },
      page: 1,
      pageSize: 9,
      projectId: null
    })
  })

  it('parses repeated ids, sort, page, page size and project', () => {
    const state = parseCatalogueUrl(convertToParamMap({ q: 'saúde', area: ['3', '1', '3'], curso: '5', ordem: 'az', pagina: '2', por_pagina: '6', projeto: '12' }), SIZES, 9)

    expect(state.filters).toEqual({ search: 'saúde', areaIds: [1, 3], centerIds: [], academicUnitIds: [], courseIds: [5], sort: 'alphabetical' })
    expect(state.page).toBe(2)
    expect(state.pageSize).toBe(6)
    expect(state.projectId).toBe(12)
  })

  it('ignores invalid values and falls back to defaults', () => {
    const state = parseCatalogueUrl(convertToParamMap({ area: ['x', '-1', '0', '2.5', '4'], ordem: 'zz', pagina: '0', por_pagina: '10', projeto: 'abc' }), SIZES, 9)

    expect(state.filters.areaIds).toEqual([4])
    expect(state.filters.sort).toBe('recent')
    expect(state.page).toBe(1)
    expect(state.pageSize).toBe(9)
    expect(state.projectId).toBeNull()
  })

  it('omits defaults and empty values when building query params', () => {
    const params = toCatalogueQueryParams(parseCatalogueUrl(convertToParamMap({}), SIZES, 9), 9)

    expect(Object.values(params).every(value => value === null)).toBeTrue()
  })

  it('round trips a populated state', () => {
    const original = parseCatalogueUrl(convertToParamMap({ q: ' teatro ', area: ['1', '2'], centro: '3', unidade: '4', curso: ['5'], ordem: 'az', pagina: '3', por_pagina: '21', projeto: '8' }), SIZES, 9)
    const params = toCatalogueQueryParams(original, 9)

    expect(params).toEqual({ q: 'teatro', area: ['1', '2'], centro: ['3'], unidade: ['4'], curso: ['5'], ordem: 'az', pagina: '3', por_pagina: '21', projeto: '8' })
    expect(parseCatalogueUrl(convertToParamMap(params), SIZES, 9)).toEqual({ ...original, filters: { ...original.filters, search: 'teatro' } })
  })
})
