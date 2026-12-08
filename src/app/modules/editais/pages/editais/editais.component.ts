import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Observable, Subject, Subscription, catchError, debounceTime, forkJoin, map, of, switchMap } from 'rxjs'
import { DataViewModule } from 'primeng/dataview'
import { DataViewPageEvent } from 'primeng/dataview'
import { HeaderComponent } from '../../../global/components/header/header.component'
import { ProjectRowComponent } from '../../components/project-row/project-row.component'
import { EditalFiltersComponent } from '../../components/edital-filters/edital-filters.component'
import { IProjectsListResponse, ProjectsService } from '../../services/projects/projects.service'
import { ICourse, IOrganizationalUnit, IProject, IProjectArea, IProjectFacets, IProjectFilters } from '../../interfaces/IProject'
import { CATALOGUE_PAGE_SIZES, DEFAULT_CATALOGUE_PAGE_SIZE, ICatalogueUrlState, defaultCatalogueFilters, parseCatalogueUrl, toCatalogueQueryParams } from '../../utils/catalogue-url.utils'

interface IProjectsQueryState {
  filters: IProjectFilters
  page: number
  pageSize: number
  filtersKey: string
}

@Component({
  selector: 'app-editais',
  standalone: true,
  imports: [FormsModule, DataViewModule, HeaderComponent, ProjectRowComponent, EditalFiltersComponent],
  templateUrl: './editais.component.html',
  styleUrl: './editais.component.scss'
})
export class EditaisComponent implements OnInit, OnDestroy {
  private projectsService = inject(ProjectsService)
  private route = inject(ActivatedRoute)
  readonly router = inject(Router)
  private readonly filtersUpdates$ = new Subject<IProjectsQueryState>()
  private filtersSubscription?: Subscription
  private optionsSubscription?: Subscription
  private routeSubscription?: Subscription
  private lastListKey?: string
  private facetsKey?: string
  private urlState: ICatalogueUrlState = { filters: defaultCatalogueFilters(), page: 1, pageSize: DEFAULT_CATALOGUE_PAGE_SIZE }

  filteredProjects: IProject[] = []
  areas: IProjectArea[] = []
  courses: ICourse[] = []
  units: IOrganizationalUnit[] = []
  loading = true
  hasLoaded = false
  loadFailed = false
  filterOptionsFailed = false
  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>
  readonly rowsPerPageOptions = CATALOGUE_PAGE_SIZES
  pageSize = DEFAULT_CATALOGUE_PAGE_SIZE
  currentPage = 1
  totalProjects = 0
  catalogueTotal: number | null = null
  facets: IProjectFacets | null = null
  filters: IProjectFilters = defaultCatalogueFilters()

  ngOnInit() {
    this.startFiltersSync()
    this.routeSubscription = this.route.queryParamMap.subscribe(map => this.applyUrl(map))
    this.loadFilterOptions()
  }

  loadFilterOptions() {
    this.optionsSubscription?.unsubscribe()
    this.filterOptionsFailed = false
    let failed = false
    const safe = <T>(options: Observable<T[]>) => options.pipe(catchError(() => {
      failed = true
      return of([] as T[])
    }))
    this.optionsSubscription = forkJoin({
      areas: safe(this.projectsService.listAreas()),
      centers: safe(this.projectsService.listCenters()),
      units: safe(this.projectsService.listUnits()),
      courses: safe(this.projectsService.listCourses())
    }).subscribe(({ areas, centers, units, courses }) => {
      this.filterOptionsFailed = failed
      this.areas = areas
      this.units = [...centers, ...units]
      this.courses = courses
    })
  }

  ngOnDestroy() {
    this.routeSubscription?.unsubscribe()
    this.filtersSubscription?.unsubscribe()
    this.optionsSubscription?.unsubscribe()
    this.filtersUpdates$.complete()
  }

  onFiltersChange(filters: IProjectFilters) {
    const onlySearchChanged = this.filtersKey({ ...filters, search: '' }) === this.filtersKey({ ...this.urlState.filters, search: '' })
    this.filters = this.cloneFilters(filters)
    this.navigate({ filters: this.filters, page: 1 }, onlySearchChanged)
  }

  onReset() {
    this.router.navigate([], { relativeTo: this.route, queryParams: {} })
  }

  onPageChange(event: DataViewPageEvent) {
    this.navigate({ page: Math.floor(event.first / event.rows) + 1, pageSize: event.rows }, false)
  }

  onSearchInput(value: string) {
    this.onFiltersChange({ ...this.filters, search: value })
  }

  submitSearch() {
    this.onFiltersChange({ ...this.filters })
  }

  get appliedSearch(): string {
    return this.urlState.filters.search.trim()
  }

  get hasAppliedSelectFilters(): boolean {
    const { areaIds, centerIds, academicUnitIds, courseIds, types, statuses, year } = this.urlState.filters
    return [areaIds, centerIds, academicUnitIds, courseIds, types, statuses].some(values => values.length > 0) || year != null
  }

  clearFromEmpty() {
    this.onReset()
    this.searchInput?.nativeElement.focus()
  }

  clearSearch() {
    this.onSearchInput('')
  }

  private applyUrl(map: ParamMap) {
    const parsed = parseCatalogueUrl(map, CATALOGUE_PAGE_SIZES, DEFAULT_CATALOGUE_PAGE_SIZE)
    this.urlState = parsed
    // Mantém o texto digitado (ex.: espaço no fim) quando a URL só difere dele pelo trim.
    const search = parsed.filters.search.trim() === this.filters.search.trim() ? this.filters.search : parsed.filters.search
    this.filters = { ...this.cloneFilters(parsed.filters), search }
    this.pageSize = parsed.pageSize
    this.currentPage = parsed.page

    const listKey = `${this.filtersKey(parsed.filters)}|${parsed.page}|${parsed.pageSize}`
    if (listKey !== this.lastListKey) {
      this.lastListKey = listKey
      this.refreshProjects()
    }
  }

  get first(): number {
    return (this.currentPage - 1) * this.pageSize
  }

  private filtersKey(filters: IProjectFilters): string {
    return JSON.stringify(toCatalogueQueryParams({ filters, page: 1, pageSize: DEFAULT_CATALOGUE_PAGE_SIZE }, DEFAULT_CATALOGUE_PAGE_SIZE))
  }

  private navigate(partial: Partial<ICatalogueUrlState>, replaceUrl: boolean) {
    const state: ICatalogueUrlState = { ...this.urlState, filters: this.filters, page: this.currentPage, pageSize: this.pageSize, ...partial }
    this.router.navigate([], { relativeTo: this.route, queryParams: toCatalogueQueryParams(state, DEFAULT_CATALOGUE_PAGE_SIZE), replaceUrl })
  }

  refreshProjects() {
    this.filtersUpdates$.next({ filters: this.cloneFilters(this.filters), page: this.currentPage, pageSize: this.pageSize, filtersKey: this.filtersKey(this.filters) })
  }

  private startFiltersSync() {
    this.filtersSubscription = this.filtersUpdates$.pipe(
      debounceTime(350),
      switchMap(query => {
        this.loading = true
        // Facetas só dependem dos filtros: troca de página reaproveita as já carregadas.
        const includeFacets = query.filtersKey !== this.facetsKey
        return this.projectsService.listProjects(query.filters, query.page, query.pageSize, false, includeFacets)
          .pipe(map(response => ({ query, response })))
      })
    ).subscribe(({ query, response }) => this.applyProjectsPage(query, response))
  }

  private applyProjectsPage(query: IProjectsQueryState, response: IProjectsListResponse) {
    const { page, totalPages } = response.pagination
    if (!response.failed && totalPages > 0 && page > totalPages) {
      this.navigate({ page: totalPages }, true)
      return
    }
    this.loadFailed = !!response.failed
    this.filteredProjects = response.projects
    this.currentPage = page
    this.totalProjects = response.pagination.total
    if (response.facets) {
      this.facets = response.facets
      this.facetsKey = query.filtersKey
    }
    if (response.catalogueTotal != null) this.catalogueTotal = response.catalogueTotal
    this.loading = false
    this.hasLoaded = true
  }

  private cloneFilters(filters: IProjectFilters): IProjectFilters {
    return { ...filters, areaIds: [...filters.areaIds], courseIds: [...filters.courseIds], centerIds: [...filters.centerIds], academicUnitIds: [...filters.academicUnitIds], types: [...filters.types], statuses: [...filters.statuses] }
  }
}
