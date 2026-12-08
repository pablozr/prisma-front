import { TestBed, fakeAsync, tick } from '@angular/core/testing'
import { provideRouter, ActivatedRoute, Router, convertToParamMap } from '@angular/router'
import { provideNoopAnimations } from '@angular/platform-browser/animations'
import { BehaviorSubject, Subject, of, throwError } from 'rxjs'
import { EditaisComponent } from './editais.component'
import { IProjectsListResponse, ProjectsService } from '../../services/projects/projects.service'
import { UsersService } from '../../../global/services/users/users.service'

describe('Catalogue navigation', () => {
  let projects: jasmine.SpyObj<ProjectsService>
  let queryParams: BehaviorSubject<ReturnType<typeof convertToParamMap>>
  beforeEach(() => {
    queryParams = new BehaviorSubject(convertToParamMap({ q: 'educação' }))
    projects = jasmine.createSpyObj('ProjectsService', ['listProjects', 'listAreas', 'listCenters', 'listUnits', 'listCourses', 'getProjectDetails'])
    projects.listProjects.and.returnValue(of({ projects: [], pagination: { page: 1, pageSize: 9, total: 0, totalPages: 1 } }))
    for (const method of ['listAreas', 'listCenters', 'listUnits', 'listCourses'] as const) projects[method].and.returnValue(of([]))
    TestBed.configureTestingModule({
      imports: [EditaisComponent],
      providers: [provideRouter([]), provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { queryParamMap: queryParams, snapshot: { queryParamMap: convertToParamMap({ q: 'educação' }) } } },
        { provide: UsersService, useValue: { user$: of(null), initialized$: of(true) } },
        { provide: ProjectsService, useValue: projects }]
    })
  })

  it('loads the query passed by home and forwards it to the catalogue request', fakeAsync(() => {
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    expect(projects.listProjects.calls.mostRecent().args[0].search).toBe('educação')
    expect(fixture.nativeElement.querySelector('input[type="search"]').value).toBe('educação')
  }))

  it('retries an unchanged query after failure and accepts a page-size change', fakeAsync(() => {
    projects.listProjects.and.returnValue(of({ failed: true, projects: [], pagination: { page: 1, pageSize: 9, total: 0, totalPages: 1 } }))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar os projetos')
    expect(fixture.nativeElement.textContent).not.toContain('0 projetos encontrados')
    fixture.nativeElement.querySelector('.portal-state button').click()
    tick(351)
    expect(projects.listProjects).toHaveBeenCalledTimes(2)
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true)
    fixture.componentInstance.onPageChange({ first: 0, rows: 12 })
    expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual(jasmine.objectContaining({ q: 'educação', por_pagina: '12' }))
    queryParams.next(convertToParamMap({ q: 'educação', por_pagina: '12' }))
    tick(351)
    expect(projects.listProjects.calls.mostRecent().args[2]).toBe(12)
  }))

  it('defaults to 24 items per page when the URL has no page size', fakeAsync(() => {
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    expect(projects.listProjects.calls.mostRecent().args[2]).toBe(24)
  }))

  it('restores filters and sort from the URL', fakeAsync(() => {
    queryParams.next(convertToParamMap({ area: ['2'], ordem: 'az' }))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    const filters = projects.listProjects.calls.mostRecent().args[0]
    expect(filters.areaIds).toEqual([2])
    expect(filters.sort).toBe('alphabetical')
  }))

  it('shows the unfiltered catalogue total in the hero', fakeAsync(() => {
    projects.listProjects.and.returnValue(of({ projects: [], pagination: { page: 1, pageSize: 9, total: 3, totalPages: 1 }, catalogueTotal: 40 }))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    expect(fixture.nativeElement.querySelector('.editais-hero__count').textContent).toContain('40')
  }))

  it('updates the URL replacing history when the search text changes', fakeAsync(() => {
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true)
    fixture.componentInstance.onSearchInput('saúde')
    const extras = navigate.calls.mostRecent().args[1]
    expect(extras?.queryParams).toEqual(jasmine.objectContaining({ q: 'saúde' }))
    expect(extras?.replaceUrl).toBeTrue()
  }))

  it('navigates to the URL without query when resetting', fakeAsync(() => {
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true)
    fixture.componentInstance.onReset()
    expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual({})
  }))

  it('shows the skeleton until the first response arrives', fakeAsync(() => {
    const first$ = new Subject<IProjectsListResponse>()
    projects.listProjects.and.returnValue(first$)
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    expect(fixture.nativeElement.querySelector('.editais-skeleton')).not.toBeNull()
  }))

  it('keeps the list in place and marks it busy while a later page loads', fakeAsync(() => {
    const first: IProjectsListResponse = { projects: [], pagination: { page: 1, pageSize: 12, total: 3, totalPages: 1 } }
    const pending$ = new Subject<IProjectsListResponse>()
    projects.listProjects.and.returnValues(of(first), pending$)
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    queryParams.next(convertToParamMap({ q: 'educação', pagina: '2' }))
    tick(351)
    fixture.detectChanges()
    const results: HTMLElement = fixture.nativeElement.querySelector('section.editais-results')
    expect(fixture.nativeElement.querySelectorAll('.editais-skeleton').length).toBe(0)
    expect(results.getAttribute('aria-busy')).toBe('true')
    expect(results.classList).toContain('editais-results--busy')
  }))

  it('keeps the paginator when the page size is the largest option', fakeAsync(() => {
    queryParams.next(convertToParamMap({ por_pagina: '48' }))
    projects.listProjects.and.returnValue(of({ projects: [], pagination: { page: 1, pageSize: 48, total: 15, totalPages: 1 } }))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    expect(fixture.nativeElement.querySelector('.p-paginator')).not.toBeNull()
  }))

  it('names the searched term and offers to clear when a search has no results', fakeAsync(() => {
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    const empty: HTMLElement = fixture.nativeElement.querySelector('.editais-empty')
    expect(empty.textContent).toContain('Nenhum projeto encontrado para “educação”')
    expect(empty.querySelector('button')?.textContent).toContain('Limpar busca e filtros')
  }))

  it('says the catalogue is empty, without actions, when there is no search or filter', fakeAsync(() => {
    queryParams.next(convertToParamMap({}))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    const empty: HTMLElement = fixture.nativeElement.querySelector('.editais-empty')
    expect(empty.textContent).toContain('Nenhum projeto publicado no momento')
    expect(empty.querySelector('button')).toBeNull()
  }))

  it('keeps the hero readable when the catalogue total is unavailable', fakeAsync(() => {
    projects.listProjects.and.returnValue(of({ failed: true, projects: [], pagination: { page: 1, pageSize: 9, total: 0, totalPages: 1 } }))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    const text: string = fixture.nativeElement.querySelector('.editais-hero__count').textContent
    expect(text).not.toContain('—')
    expect(text).toContain('Projetos publicados com dados do SIE')
  }))

  it('flags unavailable filter options and shows the notice', fakeAsync(() => {
    projects.listAreas.and.returnValue(throwError(() => new Error('down')))
    const fixture = TestBed.createComponent(EditaisComponent)
    fixture.detectChanges()
    tick(351)
    fixture.detectChanges()
    expect(fixture.componentInstance.filterOptionsFailed).toBeTrue()
    expect(fixture.nativeElement.querySelector('.edital-filters__notice')).not.toBeNull()
  }))
})
