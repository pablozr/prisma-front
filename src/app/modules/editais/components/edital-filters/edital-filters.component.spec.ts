import { TestBed } from '@angular/core/testing'
import { EditalFiltersComponent } from './edital-filters.component'

describe('EditalFiltersComponent', () => {
  it('shows academic units only for the selected parent centers', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [10], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
    component.units = [
      { id: 10, name: 'Centro A', unit_type: 'centro' },
      { id: 11, name: 'Centro B', unit_type: 'centro' },
      { id: 20, name: 'Unidade A', unit_type: 'unidade', parent_unit_id: 10 },
      { id: 21, name: 'Unidade B', unit_type: 'unidade', parent_unit_id: 11 }
    ]

    component.ngOnChanges()

    expect(component.academicUnitOptions).toEqual([{ label: 'Unidade A', value: 20 }])
  })

  it('clears selected units that do not belong to the newly selected centers', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [11], academicUnitIds: [20, 21], types: [], statuses: [], year: null, sort: 'recent' }
    component.units = [
      { id: 10, name: 'Centro A', unit_type: 'centro' },
      { id: 11, name: 'Centro B', unit_type: 'centro' },
      { id: 20, name: 'Unidade A', unit_type: 'unidade', parent_unit_id: 10 },
      { id: 21, name: 'Unidade B', unit_type: 'unidade', parent_unit_id: 11 }
    ]
    spyOn(component.filtersChange, 'emit')

    component.onCenterChange()

    expect(component.filters.academicUnitIds).toEqual([21])
    expect(component.filtersChange.emit).toHaveBeenCalledWith(jasmine.objectContaining({ centerIds: [11], academicUnitIds: [21] }))
  })

  it('hides options without projects in the facets but keeps selected ones', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [3], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
    component.areas = [
      { id: 1, name: 'Saúde', slug: 'saude' },
      { id: 2, name: 'Educação', slug: 'educacao' },
      { id: 3, name: 'Cultura', slug: 'cultura' },
      { id: 4, name: 'Meio ambiente', slug: 'meio-ambiente' }
    ]
    component.facets = {
      areas: [{ id: 1, total: 5 }, { id: 2, total: 0 }, { id: 3, total: 0 }],
      centers: [],
      units: [],
      courses: [],
      types: [],
      statuses: [],
      years: { min: null, max: null }
    }

    component.ngOnChanges()

    expect(component.areaOptions.map(option => option.value)).toEqual([1, 3])
  })

  it('shows every option when facets are not available', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
    component.areas = [{ id: 1, name: 'Saúde', slug: 'saude' }, { id: 2, name: 'Educação', slug: 'educacao' }]

    component.ngOnChanges()

    expect(component.areaOptions.length).toBe(2)
  })

  it('labels duplicated unit names with the center acronym', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
    component.units = [
      { id: 10, name: 'Centro de Ciências Exatas e Tecnologia', unit_type: 'centro' },
      { id: 11, name: 'Centro de Letras e Artes', unit_type: 'centro' },
      { id: 20, name: 'Secretaria Acadêmica', unit_type: 'unidade', parent_unit_id: 10 },
      { id: 21, name: 'Secretaria Acadêmica', unit_type: 'unidade', parent_unit_id: 11 },
      { id: 22, name: 'Escola de Teatro', unit_type: 'unidade', parent_unit_id: 11 }
    ]

    component.ngOnChanges()

    expect(component.academicUnitOptions).toEqual([
      { label: 'Secretaria Acadêmica — CCET', value: 20 },
      { label: 'Secretaria Acadêmica — CLA', value: 21 },
      { label: 'Escola de Teatro', value: 22 }
    ])
  })

  it('counts only the select filters, ignoring the search text', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: 'saúde', areaIds: [1, 2], courseIds: [3], centerIds: [4], academicUnitIds: [5, 6], types: [], statuses: [], year: null, sort: 'recent' }

    expect(component.selectFilterCount).toBe(6)
  })

  it('clears the select filters keeping search and sort', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: 'saúde', areaIds: [1], courseIds: [3], centerIds: [4], academicUnitIds: [5], types: [], statuses: [], year: null, sort: 'alphabetical' }
    spyOn(component.filtersChange, 'emit')

    component.clearSelectFilters()

    expect(component.filters).toEqual({ search: 'saúde', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'alphabetical' })
    expect(component.filtersChange.emit).toHaveBeenCalled()
  })

  it('counts type, status and year as select filters', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [1], courseIds: [], centerIds: [], academicUnitIds: [], types: ['Ensino', 'Pesquisa'], statuses: ['Em andamento'], year: 2024, sort: 'recent' }

    expect(component.selectFilterCount).toBe(5)
  })

  it('builds type and status options from facets keeping selected ones', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: ['Extensão'], statuses: [], year: null, sort: 'recent' }
    component.facets = {
      areas: [], centers: [], units: [], courses: [],
      types: [{ value: 'Pesquisa', total: 3 }, { value: 'Ensino', total: 5 }, { value: 'Inovação', total: 0 }],
      statuses: [{ value: 'Suspenso', total: 1 }],
      years: { min: null, max: null }
    }

    component.ngOnChanges()

    expect(component.typeOptions.map(option => option.value)).toEqual(['Ensino', 'Extensão', 'Pesquisa'])
    expect(component.statusOptions.map(option => option.value)).toEqual(['Suspenso'])
  })

  it('lists years in descending order after the empty option and keeps the selected year', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: 1990, sort: 'recent' }
    component.facets = { areas: [], centers: [], units: [], courses: [], types: [], statuses: [], years: { min: 2020, max: 2022 } }

    component.ngOnChanges()

    expect(component.yearOptions.map(option => option.value)).toEqual([null, 2022, 2021, 2020, 1990])
    expect(component.yearOptions[0].label).toBe('Qualquer ano')
  })

  it('labels active chips and removes type and year filters', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [10], academicUnitIds: [], types: ['Ensino', 'Pesquisa'], statuses: [], year: 2024, sort: 'recent' }
    component.units = [{ id: 10, name: 'Centro A', unit_type: 'centro' }]
    component.ngOnChanges()
    spyOn(component.filtersChange, 'emit')

    const labels = component.activeFilters.map(chip => chip.label)
    expect(labels).toEqual(['Centro / Unidade: Centro A', 'Tipo: Ensino', 'Tipo: Pesquisa', 'Vigência: 2024'])

    component.removeFilter(component.activeFilters.find(chip => chip.type === 'type' && chip.value === 'Ensino')!)
    expect(component.filters.types).toEqual(['Pesquisa'])
    component.removeFilter(component.activeFilters.find(chip => chip.type === 'year')!)
    expect(component.filters.year).toBeNull()
    expect(component.filtersChange.emit).toHaveBeenCalledTimes(2)
  })

  it('summarises selections with singular and plural labels', () => {
    const component = new EditalFiltersComponent()

    expect(component.selectionSummary(0, 'área selecionada', 'áreas selecionadas')).toBe('')
    expect(component.selectionSummary(1, 'área selecionada', 'áreas selecionadas')).toBe('1 área selecionada')
    expect(component.selectionSummary(3, 'área selecionada', 'áreas selecionadas')).toBe('3 áreas selecionadas')
  })

  it('shows a drawer toggle with the active count on mobile', () => {
    spyOn(window, 'matchMedia').and.returnValue({
      matches: true,
      addEventListener() {},
      removeEventListener() {}
    } as unknown as MediaQueryList)
    const fixture = TestBed.createComponent(EditalFiltersComponent)
    fixture.componentInstance.filters = { search: '', areaIds: [1, 2], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
    fixture.componentInstance.areas = []
    fixture.componentInstance.courses = []
    fixture.componentInstance.units = []
    fixture.detectChanges()

    const el: HTMLElement = fixture.nativeElement
    expect(el.querySelector('.edital-filters__drawer-toggle')?.textContent?.trim()).toBe('Filtros (2)')
    expect(el.querySelector('.edital-filters__controls')).toBeNull()
  })

  it('shows a notice when options are unavailable and emits retryOptions on click', () => {
    const fixture = TestBed.createComponent(EditalFiltersComponent)
    const component = fixture.componentInstance
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], types: [], statuses: [], year: null, sort: 'recent' }
    component.areas = []
    component.courses = []
    component.units = []
    component.optionsUnavailable = true
    spyOn(component.retryOptions, 'emit')
    fixture.detectChanges()

    const el: HTMLElement = fixture.nativeElement
    const notice = el.querySelector('.edital-filters__notice')
    expect(notice?.textContent).toContain('Não foi possível carregar as opções de filtro')
    notice?.querySelector('button')?.click()
    expect(component.retryOptions.emit).toHaveBeenCalled()
  })
})
