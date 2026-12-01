import { ParamMap, Params } from '@angular/router'
import { IProjectFilters } from '../interfaces/IProject'

export interface ICatalogueUrlState {
  filters: IProjectFilters
  page: number
  pageSize: number
  projectId: number | null
}

function parseIds(values: string[]): number[] {
  const ids = values.map(Number).filter(value => Number.isInteger(value) && value > 0)
  return [...new Set(ids)].sort((a, b) => a - b)
}

export function defaultCatalogueFilters(): IProjectFilters {
  return { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], sort: 'recent' }
}

function parsePositiveInt(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

export function parseCatalogueUrl(map: ParamMap, allowedPageSizes: number[], defaultPageSize: number): ICatalogueUrlState {
  const pageSize = parsePositiveInt(map.get('por_pagina'))
  return {
    filters: {
      search: map.get('q') ?? '',
      areaIds: parseIds(map.getAll('area')),
      centerIds: parseIds(map.getAll('centro')),
      academicUnitIds: parseIds(map.getAll('unidade')),
      courseIds: parseIds(map.getAll('curso')),
      sort: map.get('ordem') === 'az' ? 'alphabetical' : 'recent'
    },
    page: parsePositiveInt(map.get('pagina')) ?? 1,
    pageSize: pageSize !== null && allowedPageSizes.includes(pageSize) ? pageSize : defaultPageSize,
    projectId: parsePositiveInt(map.get('projeto'))
  }
}

export function toCatalogueQueryParams(state: ICatalogueUrlState, defaultPageSize: number): Params {
  const { filters } = state
  const ids = (values: number[]) => (values.length ? [...values].sort((a, b) => a - b).map(String) : null)
  return {
    q: filters.search.trim() || null,
    area: ids(filters.areaIds),
    centro: ids(filters.centerIds),
    unidade: ids(filters.academicUnitIds),
    curso: ids(filters.courseIds),
    ordem: filters.sort === 'alphabetical' ? 'az' : null,
    pagina: state.page > 1 ? String(state.page) : null,
    por_pagina: state.pageSize !== defaultPageSize ? String(state.pageSize) : null,
    projeto: state.projectId !== null ? String(state.projectId) : null
  }
}
