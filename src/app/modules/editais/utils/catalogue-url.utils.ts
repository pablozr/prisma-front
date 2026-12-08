import { ParamMap, Params } from '@angular/router'
import { IProjectFilters } from '../interfaces/IProject'

export const CATALOGUE_PAGE_SIZES = [12, 24, 48]
export const DEFAULT_CATALOGUE_PAGE_SIZE = 24

export interface ICatalogueUrlState {
  filters: IProjectFilters
  page: number
  pageSize: number
}

function parseIds(values: string[]): number[] {
  const ids = values.map(Number).filter(value => Number.isInteger(value) && value > 0)
  return [...new Set(ids)].sort((a, b) => a - b)
}

export function normalizeTexts(values: string[]): string[] {
  const texts = values.map(value => value.trim()).filter(Boolean)
  return [...new Set(texts)].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

function parseYear(value: string | null): number | null {
  if (value === null || !/^\d{4}$/.test(value)) return null
  const year = Number(value)
  return year >= 1900 && year <= 2100 ? year : null
}

export function defaultCatalogueFilters(): IProjectFilters {
  return { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
}

export function parsePositiveInt(value: string | null): number | null {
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
      types: normalizeTexts(map.getAll('tipo')),
      statuses: normalizeTexts(map.getAll('situacao')),
      year: parseYear(map.get('ano')),
      sort: map.get('ordem') === 'az' ? 'alphabetical' : 'recent'
    },
    page: parsePositiveInt(map.get('pagina')) ?? 1,
    pageSize: pageSize !== null && allowedPageSizes.includes(pageSize) ? pageSize : defaultPageSize
  }
}

export function toCatalogueQueryParams(state: ICatalogueUrlState, defaultPageSize: number): Params {
  const { filters } = state
  const ids = (values: number[]) => (values.length ? [...values].sort((a, b) => a - b).map(String) : null)
  const texts = (values: string[]) => (values.length ? normalizeTexts(values) : null)
  return {
    q: filters.search.trim() || null,
    area: ids(filters.areaIds),
    centro: ids(filters.centerIds),
    unidade: ids(filters.academicUnitIds),
    curso: ids(filters.courseIds),
    tipo: texts(filters.types),
    situacao: texts(filters.statuses),
    ano: filters.year !== null ? String(filters.year) : null,
    ordem: filters.sort === 'alphabetical' ? 'az' : null,
    pagina: state.page > 1 ? String(state.page) : null,
    por_pagina: state.pageSize !== defaultPageSize ? String(state.pageSize) : null
  }
}
