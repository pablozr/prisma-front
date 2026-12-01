import { EditalFiltersComponent } from './edital-filters.component'

describe('EditalFiltersComponent', () => {
  it('shows academic units only for the selected parent centers', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [10], academicUnitIds: [], sort: 'recent' }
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
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [11], academicUnitIds: [20, 21], sort: 'recent' }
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
    component.filters = { search: '', areaIds: [3], courseIds: [], centerIds: [], academicUnitIds: [], sort: 'recent' }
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
      courses: []
    }

    component.ngOnChanges()

    expect(component.areaOptions.map(option => option.value)).toEqual([1, 3])
  })

  it('shows every option when facets are not available', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], sort: 'recent' }
    component.areas = [{ id: 1, name: 'Saúde', slug: 'saude' }, { id: 2, name: 'Educação', slug: 'educacao' }]

    component.ngOnChanges()

    expect(component.areaOptions.length).toBe(2)
  })

  it('labels duplicated unit names with the center acronym', () => {
    const component = new EditalFiltersComponent()
    component.filters = { search: '', areaIds: [], courseIds: [], centerIds: [], academicUnitIds: [], sort: 'recent' }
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
})
