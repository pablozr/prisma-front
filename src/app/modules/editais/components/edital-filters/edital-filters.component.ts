import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, QueryList, ViewChildren, HostListener } from '@angular/core'
import { CommonModule, NgTemplateOutlet } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { DrawerModule } from 'primeng/drawer'
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect'
import {
  ICourse,
  IOrganizationalUnit,
  IFacetCount,
  IFacetValueCount,
  IProjectArea,
  IProjectFacets,
  IProjectFilters
} from '../../interfaces/IProject'
import { buildUnitLabels } from '../../utils/unit-label.utils'

const MOBILE_QUERY = '(max-width: 640px)'

interface IOption<T = string | number> {
  label: string
  value: T
  icon?: string
}

type IArrayFilterKey = 'areaIds' | 'centerIds' | 'academicUnitIds' | 'courseIds' | 'types' | 'statuses'

type IFilterChipType =
  | 'area'
  | 'center'
  | 'academicUnit'
  | 'course'
  | 'type'
  | 'status'
  | 'year'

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
    NgTemplateOutlet,
    MultiSelectModule,
    DrawerModule
  ],
  templateUrl: './edital-filters.component.html',
  styleUrl: './edital-filters.component.scss'
})
export class EditalFiltersComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) filters!: IProjectFilters
  @Input({ required: true }) areas: IProjectArea[] = []
  @Input({ required: true }) courses: ICourse[] = []
  @Input({ required: true }) units: IOrganizationalUnit[] = []
  @Input() resultCount: number | null = 0
  @Input() facets: IProjectFacets | null = null
  @Input() optionsUnavailable = false

  @Output() filtersChange = new EventEmitter<IProjectFilters>()
  @Output() reset = new EventEmitter<void>()
  @Output() retryOptions = new EventEmitter<void>()

  filtersDrawerOpen = false
  @ViewChildren(MultiSelect) private selects?: QueryList<MultiSelect>
  isMobile = false

  private mql?: MediaQueryList
  private onMediaChange = (event: MediaQueryListEvent) => {
    this.isMobile = event.matches
    if (!event.matches) this.filtersDrawerOpen = false
  }

  areaOptions: IOption<number>[] = []
  courseOptions: IOption<number>[] = []
  centerOptions: IOption<number>[] = []
  academicUnitOptions: IOption<number>[] = []
  typeOptions: IOption<string>[] = []
  statusOptions: IOption<string>[] = []
  yearOptions: IOption<number | null>[] = [{ label: 'Qualquer ano', value: null }]

  private unitLabels = new Map<number, string>()

  ngOnInit() {
    this.mql = window.matchMedia(MOBILE_QUERY)
    this.isMobile = this.mql.matches
    this.mql.addEventListener('change', this.onMediaChange)
  }

  ngOnDestroy() {
    this.mql?.removeEventListener('change', this.onMediaChange)
  }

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
    this.typeOptions = this.valueOptions(this.facets?.types, this.filters?.types)
    this.statusOptions = this.valueOptions(this.facets?.statuses, this.filters?.statuses)
    this.yearOptions = this.buildYearOptions()
  }

  get activeCount(): number {
    return (this.filters.search?.trim() ? 1 : 0) + this.selectFilterCount
  }

  get selectFilterCount(): number {
    const { areaIds, centerIds, academicUnitIds, courseIds, types, statuses, year } = this.filters
    return (
      (areaIds?.length ?? 0) +
      (centerIds?.length ?? 0) +
      (academicUnitIds?.length ?? 0) +
      (courseIds?.length ?? 0) +
      (types?.length ?? 0) +
      (statuses?.length ?? 0) +
      (year != null ? 1 : 0)
    )
  }

  get activeFilters(): IActiveFilterChip[] {
    const chips: IActiveFilterChip[] = []
    this.addArrayFilterChips(chips, 'area', 'Área', this.filters.areaIds, this.areaOptions)
    this.addArrayFilterChips(chips, 'center', 'Centro / Unidade', this.filters.centerIds, this.centerOptions)
    this.addArrayFilterChips(
      chips,
      'academicUnit',
      'Unidade executora',
      this.filters.academicUnitIds,
      this.academicUnitOptions
    )
    this.addArrayFilterChips(chips, 'course', 'Curso', this.filters.courseIds, this.courseOptions)
    this.addArrayFilterChips(chips, 'type', 'Tipo', this.filters.types, this.typeOptions)
    this.addArrayFilterChips(chips, 'status', 'Situação', this.filters.statuses, this.statusOptions)
    if (this.filters.year != null) {
      chips.push({ key: `year-${this.filters.year}`, label: `Vigência: ${this.filters.year}`, type: 'year', value: this.filters.year })
    }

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

  private valueOptions(facetList: IFacetValueCount[] | undefined, selected: string[] | undefined): IOption<string>[] {
    const values = new Set([...(facetList ?? []).filter(facet => facet.total > 0).map(facet => facet.value), ...(selected ?? [])])
    return [...values]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .map(value => ({ label: value, value }))
  }

  private buildYearOptions(): IOption<number | null>[] {
    const years = new Set<number>()
    const { min, max } = this.facets?.years ?? { min: null, max: null }
    if (min != null && max != null) {
      for (let year = max; year >= min; year--) years.add(year)
    }
    if (this.filters?.year != null) years.add(this.filters.year)
    const sorted = [...years].sort((a, b) => b - a).map(year => ({ label: String(year), value: year as number | null }))
    return [{ label: 'Qualquer ano', value: null }, ...sorted]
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

  clearSelectFilters() {
    this.filters.areaIds = []
    this.filters.centerIds = []
    this.filters.academicUnitIds = []
    this.filters.courseIds = []
    this.filters.types = []
    this.filters.statuses = []
    this.filters.year = null
    this.onChange()
  }

  closeFiltersDrawer() {
    this.filtersDrawerOpen = false
  }

  // O Escape da gaveta é nosso: primeiro fecha o painel de select aberto. Se a gaveta fechasse junto,
  // o select seria destruído e o painel (no body, ainda animando) ficaria órfão na tela.
  @HostListener('document:keydown.escape')
  onDrawerEscape() {
    if (!this.filtersDrawerOpen) return
    const open = this.selects?.filter(select => !!select.overlayViewChild?.modalVisible) ?? []
    if (open.length) {
      open.forEach(select => select.overlayVisible && select.hide())
      return
    }
    this.closeFiltersDrawer()
  }

  selectionSummary(count: number, singular: string, plural: string): string {
    if (count === 0) return ''
    return `${count} ${count === 1 ? singular : plural}`
  }

  // Se o PrimeNG abriu o painel para cima por falta de espaço, rola a página e realinha para baixo.
  // Usa overlayViewChild/overlayEl, internals do PrimeNG 19.2: revisar ao atualizar o PrimeNG.
  keepPanelBelow(select: MultiSelect) {
    if (this.isMobile) return
    const overlay = select.overlayViewChild?.overlayEl as HTMLElement | undefined
    const target = (select.el.nativeElement as HTMLElement).getBoundingClientRect()
    if (!overlay || overlay.getBoundingClientRect().top >= target.top) return
    const missing = target.bottom + overlay.offsetHeight + 12 - window.innerHeight
    if (missing <= 0) return
    window.scrollBy({ top: missing, behavior: 'instant' })
    select.overlayViewChild?.alignOverlay()
  }

  setSort(sort: IProjectFilters['sort']) {
    if (this.filters.sort === sort) return
    this.filters.sort = sort
    this.onChange()
  }

  setYear(year: number | null) {
    this.filters.year = year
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
    const text = String(chip.value)

    switch (chip.type) {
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
      case 'type':
        this.filters.types = (this.filters.types ?? []).filter(item => item !== text)
        break
      case 'status':
        this.filters.statuses = (this.filters.statuses ?? []).filter(item => item !== text)
        break
      case 'year':
        this.filters.year = null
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
    type: Extract<IFilterChipType, 'area' | 'center' | 'academicUnit' | 'course' | 'type' | 'status'>,
    prefix: string,
    selectedValues: (number | string)[] | null | undefined,
    options: IOption<number | string>[]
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

  private resolveOptionLabel(options: IOption<number | string>[], value: number | string): string {
    const option = options.find(item => item.value === value)
    if (option?.label) {
      return option.label
    }

    return String(value)
  }
}
