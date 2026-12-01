import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { InputTextModule } from 'primeng/inputtext'
import { MultiSelectModule } from 'primeng/multiselect'
import {
  ICourse,
  IOrganizationalUnit,
  IFacetCount,
  IProjectArea,
  IProjectFacets,
  IProjectFilters
} from '../../interfaces/IProject'
import { buildUnitLabels } from '../../utils/unit-label.utils'

interface IOption<T = string | number> {
  label: string
  value: T
  icon?: string
}

type IArrayFilterKey = 'areaIds' | 'centerIds' | 'academicUnitIds' | 'courseIds'

type IFilterChipType =
  | 'search'
  | 'area'
  | 'center'
  | 'academicUnit'
  | 'course'

interface IActiveFilterChip {
  key: string
  label: string
  type: IFilterChipType
  value?: number | string
}

@Component({
  selector: 'app-edital-filters',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    MultiSelectModule
  ],
  templateUrl: './edital-filters.component.html',
  styleUrl: './edital-filters.component.scss'
})
export class EditalFiltersComponent implements OnChanges {
  @Input({ required: true }) filters!: IProjectFilters
  @Input({ required: true }) areas: IProjectArea[] = []
  @Input({ required: true }) courses: ICourse[] = []
  @Input({ required: true }) units: IOrganizationalUnit[] = []
  @Input() resultCount: number | null = 0
  @Input() facets: IProjectFacets | null = null

  @Output() filtersChange = new EventEmitter<IProjectFilters>()
  @Output() reset = new EventEmitter<void>()

  showMoreFilters = false

  areaOptions: IOption<number>[] = []
  courseOptions: IOption<number>[] = []
  centerOptions: IOption<number>[] = []
  academicUnitOptions: IOption<number>[] = []

  private unitLabels = new Map<number, string>()

  ngOnChanges() {
    this.unitLabels = buildUnitLabels(this.units)
    this.areaOptions = this.areas
      .filter(a => this.isAvailable(this.facets?.areas, a.id, this.filters?.areaIds))
      .map(a => ({ label: a.name, value: a.id }))
    this.courseOptions = this.courses
      .filter(c => this.isAvailable(this.facets?.courses, c.id, this.filters?.courseIds))
      .map(c => ({ label: c.name, value: c.id }))

    this.centerOptions = this.units
      .filter(unit => unit.unit_type === 'centro' && this.isAvailable(this.facets?.centers, unit.id, this.filters?.centerIds))
      .map(unit => this.toUnitOption(unit))

    this.updateAcademicUnitOptions()
  }

  get coursePlaceholder(): string {
    return 'Todos os cursos'
  }

  get activeCount(): number {
    const { areaIds, courseIds, centerIds, academicUnitIds } = this.filters
    return (
      (this.filters.search?.trim() ? 1 : 0) +
      (areaIds?.length ?? 0) +
      (courseIds?.length ?? 0) +
      (centerIds?.length ?? 0) +
      (academicUnitIds?.length ?? 0)
    )
  }

  get activeFilters(): IActiveFilterChip[] {
    const chips: IActiveFilterChip[] = []
    const search = this.filters.search.trim()

    if (search) {
      chips.push({
        key: 'search',
        label: `Busca: ${search}`,
        type: 'search'
      })
    }

    this.addArrayFilterChips(chips, 'area', 'Área', this.filters.areaIds, this.areaOptions)
    this.addArrayFilterChips(chips, 'center', 'Centro', this.filters.centerIds, this.centerOptions)
    this.addArrayFilterChips(
      chips,
      'academicUnit',
      'Unidade',
      this.filters.academicUnitIds,
      this.academicUnitOptions
    )
    this.addArrayFilterChips(chips, 'course', 'Curso', this.filters.courseIds, this.courseOptions)

    return chips
  }

  private toUnitOption(unit: IOrganizationalUnit): IOption<number> {
    return {
      label: this.unitLabels.get(unit.id) ?? unit.name,
      value: unit.id
    }
  }

  private isAvailable(facetList: IFacetCount[] | undefined, id: number, selectedIds: number[] | null | undefined): boolean {
    if (!facetList) return true
    return (selectedIds ?? []).includes(id) || facetList.some(facet => facet.id === id && facet.total > 0)
  }

  private updateAcademicUnitOptions() {
    const selectedCenterIds = new Set(this.filters.centerIds ?? [])
    const academicUnits = this.units.filter(unit => unit.unit_type === 'unidade')
    const visibleAcademicUnits = selectedCenterIds.size
      ? academicUnits.filter(unit => unit.parent_unit_id != null && selectedCenterIds.has(unit.parent_unit_id))
      : academicUnits

    this.academicUnitOptions = visibleAcademicUnits
      .filter(unit => this.isAvailable(this.facets?.units, unit.id, this.filters.academicUnitIds))
      .map(unit => this.toUnitOption(unit))
  }

  onChange() {
    this.filtersChange.emit({ ...this.filters })
  }

  setSort(sort: IProjectFilters['sort']) {
    if (this.filters.sort === sort) return
    this.filters.sort = sort
    this.onChange()
  }

  onMultiSelectClear(key: IArrayFilterKey) {
    this.filters[key] = []
    if (key === 'centerIds') {
      this.onCenterChange()
      return
    }
    this.onChange()
  }

  onCenterChange() {
    this.filters.centerIds ??= []
    this.updateAcademicUnitOptions()
    const visibleAcademicUnitIds = new Set(this.academicUnitOptions.map(option => option.value))
    this.filters.academicUnitIds = (this.filters.academicUnitIds ?? []).filter(id => visibleAcademicUnitIds.has(id))
    this.onChange()
  }

  removeFilter(chip: IActiveFilterChip) {
    const value = Number(chip.value)

    switch (chip.type) {
      case 'search':
        this.filters.search = ''
        break
      case 'area':
        this.filters.areaIds = (this.filters.areaIds ?? []).filter(id => id !== value)
        break
      case 'center':
        this.filters.centerIds = (this.filters.centerIds ?? []).filter(id => id !== value)
        this.onCenterChange()
        return
      case 'academicUnit':
        this.filters.academicUnitIds = (this.filters.academicUnitIds ?? []).filter(id => id !== value)
        break
      case 'course':
        this.filters.courseIds = (this.filters.courseIds ?? []).filter(id => id !== value)
        break
      default:
        return
    }

    this.onChange()
  }

  onReset() {
    this.reset.emit()
  }

  private addArrayFilterChips(
    chips: IActiveFilterChip[],
    type: Extract<IFilterChipType, 'area' | 'center' | 'academicUnit' | 'course'>,
    prefix: string,
    selectedValues: number[] | null | undefined,
    options: IOption<number>[]
  ) {
    for (const value of selectedValues ?? []) {
      chips.push({
        key: `${type}-${value}`,
        label: `${prefix}: ${this.resolveOptionLabel(options, value)}`,
        type,
        value
      })
    }
  }

  private resolveOptionLabel<T extends string | number>(options: IOption<T>[], value: T): string {
    const option = options.find(item => item.value === value)
    if (option?.label) {
      return option.label
    }

    return String(value)
  }
}
