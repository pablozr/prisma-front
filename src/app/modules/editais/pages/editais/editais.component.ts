import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import { CommonModule, Location } from '@angular/common'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Subject, Subscription, debounceTime, forkJoin, map, switchMap } from 'rxjs'
import { DataViewModule } from 'primeng/dataview'
import { DataViewPageEvent } from 'primeng/dataview'
import { HeaderComponent } from '../../../global/components/header/header.component'
import { BreadcrumbsComponent, IBreadcrumbItem } from '../../../global/components/breadcrumbs/breadcrumbs.component'
import { EditalCardComponent } from '../../components/edital-card/edital-card.component'
import { EditalFiltersComponent } from '../../components/edital-filters/edital-filters.component'
import { DetailsDialogComponent } from '../../components/details-dialog/details-dialog.component'
import { IProjectsListResponse, ProjectsService } from '../../services/projects/projects.service'
import { ICourse, IOrganizationalUnit, IProject, IProjectArea, IProjectFacets, IProjectFilters } from '../../interfaces/IProject'
import { ICatalogueUrlState, defaultCatalogueFilters, parseCatalogueUrl, toCatalogueQueryParams } from '../../utils/catalogue-url.utils'

interface IProjectsQueryState {
  filters: IProjectFilters
  page: number
  pageSize: number
  filtersKey: string
}

const ROWS_PER_PAGE_OPTIONS = [3, 6, 9, 21]
const DEFAULT_PAGE_SIZE = 9

@Component({
  selector: 'app-editais',
  standalone: true,
  imports: [CommonModule, DataViewModule, HeaderComponent, BreadcrumbsComponent, EditalCardComponent, EditalFiltersComponent, DetailsDialogComponent],
  templateUrl: './editais.component.html',
  styleUrl: './editais.component.scss'
})
export class EditaisComponent implements OnInit, OnDestroy {
  private projectsService = inject(ProjectsService)
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private location = inject(Location)
  private readonly filtersUpdates$ = new Subject<IProjectsQueryState>()
  private filtersSubscription?: Subscription
  private catalogueSubscription?: Subscription
  private detailsLoadSubscription?: Subscription
  private routeSubscription?: Subscription
  private lastListKey?: string
  private facetsKey?: string
  private openedByClick = false
  private urlState: ICatalogueUrlState = { filters: defaultCatalogueFilters(), page: 1, pageSize: DEFAULT_PAGE_SIZE, projectId: null }

  readonly breadcrumbs: IBreadcrumbItem[] = [
    { label: 'Início', route: '/home', icon: 'pi pi-home' },
    { label: 'Catálogo de projetos', icon: 'pi pi-file' }
  ]
  filteredProjects: IProject[] = []
  areas: IProjectArea[] = []
  courses: ICourse[] = []
  units: IOrganizationalUnit[] = []
  loading = true
  loadFailed = false
  readonly rowsPerPageOptions = ROWS_PER_PAGE_OPTIONS
  pageSize = DEFAULT_PAGE_SIZE
  currentPage = 1
  totalProjects = 0
  catalogueTotal: number | null = null
  facets: IProjectFacets | null = null
  filters: IProjectFilters = defaultCatalogueFilters()
  detailsDialogVisible = false
  detailsProject: IProject | null = null

  ngOnInit() {
    this.startFiltersSync()
    this.routeSubscription = this.route.queryParamMap.subscribe(map => this.applyUrl(map))
    this.catalogueSubscription = forkJoin({
      areas: this.projectsService.listAreas(),
      centers: this.projectsService.listCenters(),
      units: this.projectsService.listUnits(),
      courses: this.projectsService.listCourses()
    }).subscribe(({ areas, centers, units, courses }) => {
      this.areas = areas
      this.units = [...centers, ...units]
      this.courses = courses
    })
  }

  ngOnDestroy() {
    this.routeSubscription?.unsubscribe()
    this.filtersSubscription?.unsubscribe()
    this.catalogueSubscription?.unsubscribe()
    this.detailsLoadSubscription?.unsubscribe()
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

  onDetails(project: IProject) {
    this.detailsProject = project
    this.detailsDialogVisible = true
    this.openedByClick = true
    this.navigate({ projectId: project.id }, false)
    this.loadDetails(project.id, detailedProject => {
      if (this.detailsProject?.id !== project.id) return
      this.detailsProject = detailedProject
      this.filteredProjects = this.filteredProjects.map(item => item.id === project.id ? detailedProject : item)
    })
  }

  onDetailsDialogVisibleChange(visible: boolean) {
    this.detailsDialogVisible = visible
    if (visible) return
    this.detailsProject = null
    const openedByClick = this.openedByClick
    this.openedByClick = false
    if (openedByClick) this.location.back()
    else this.navigate({ projectId: null }, true)
  }

  private applyUrl(map: ParamMap) {
    const parsed = parseCatalogueUrl(map, ROWS_PER_PAGE_OPTIONS, DEFAULT_PAGE_SIZE)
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

    if (parsed.projectId === null) {
      if (this.detailsDialogVisible || this.detailsProject) {
        this.detailsLoadSubscription?.unsubscribe()
        this.detailsDialogVisible = false
        this.detailsProject = null
      }
      this.openedByClick = false
    } else if (parsed.projectId !== this.detailsProject?.id) {
      this.loadDetails(
        parsed.projectId,
        project => { this.detailsProject = project; this.detailsDialogVisible = true },
        () => this.navigate({ projectId: null }, true)
      )
    }
  }

  get first(): number {
    return (this.currentPage - 1) * this.pageSize
  }

  private loadDetails(id: number, onLoad: (project: IProject) => void, onError: () => void = () => undefined) {
    this.detailsLoadSubscription?.unsubscribe()
    this.detailsLoadSubscription = this.projectsService.getProjectDetails(id).subscribe({ next: onLoad, error: onError })
  }

  private filtersKey(filters: IProjectFilters): string {
    return JSON.stringify(toCatalogueQueryParams({ filters, page: 1, pageSize: DEFAULT_PAGE_SIZE, projectId: null }, DEFAULT_PAGE_SIZE))
  }

  private navigate(partial: Partial<ICatalogueUrlState>, replaceUrl: boolean) {
    const state: ICatalogueUrlState = { ...this.urlState, filters: this.filters, page: this.currentPage, pageSize: this.pageSize, ...partial }
    this.router.navigate([], { relativeTo: this.route, queryParams: toCatalogueQueryParams(state, DEFAULT_PAGE_SIZE), replaceUrl })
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
  }

  private cloneFilters(filters: IProjectFilters): IProjectFilters {
    return { ...filters, areaIds: [...filters.areaIds], courseIds: [...filters.courseIds], centerIds: [...filters.centerIds], academicUnitIds: [...filters.academicUnitIds] }
  }
}
