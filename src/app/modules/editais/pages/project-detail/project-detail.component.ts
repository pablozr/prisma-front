import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Title } from '@angular/platform-browser'
import { toSignal } from '@angular/core/rxjs-interop'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { HttpErrorResponse } from '@angular/common/http'
import { BehaviorSubject, Observable, catchError, map, of, startWith, switchMap, tap } from 'rxjs'
import { HeaderComponent } from '../../../global/components/header/header.component'
import { BreadcrumbsComponent, IBreadcrumbItem } from '../../../global/components/breadcrumbs/breadcrumbs.component'
import { ICourse, IProject } from '../../interfaces/IProject'
import { ProjectsService } from '../../services/projects/projects.service'
import { parsePositiveInt } from '../../utils/catalogue-url.utils'
import { parseProjectDate } from '../../utils/project-date.utils'
import { displayTitle, distinctText, excerpt, organizationLabel, periodLabel, statusTone } from '../../utils/project-labels.utils'

type DetailState =
  | { status: 'loading' }
  | { status: 'ready'; project: IProject }
  | { status: 'not-found' }
  | { status: 'error' }

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent, BreadcrumbsComponent],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent {
  private projectsService = inject(ProjectsService)
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private title = inject(Title)
  private retry$ = new BehaviorSubject<void>(undefined)

  readonly backUrl = this.resolveBackUrl()
  readonly backTree = this.router.parseUrl(this.backUrl)

  readonly state = toSignal(
    this.route.paramMap.pipe(
      switchMap(params => this.retry$.pipe(map(() => parsePositiveInt(params.get('id'))))),
      switchMap((id): Observable<DetailState> => {
        if (id === null) {
          this.setNotFoundTitle()
          return of({ status: 'not-found' })
        }
        return this.projectsService.getProjectDetails(id).pipe(
          tap(project => this.title.setTitle(`${this.projectTitle(project)} · PRISMA — UNIRIO`)),
          map((project): DetailState => ({ status: 'ready', project })),
          catchError((error: unknown) => {
            // A API responde 400 "Projeto não encontrado." para id inexistente.
            const status = error instanceof HttpErrorResponse && [400, 404].includes(error.status) ? 'not-found' : 'error'
            if (status === 'not-found') this.setNotFoundTitle()
            return of<DetailState>({ status })
          }),
          startWith<DetailState>({ status: 'loading' })
        )
      })
    ),
    { initialValue: { status: 'loading' } as DetailState }
  )

  retry() {
    this.retry$.next()
  }

  breadcrumbs(project: IProject): IBreadcrumbItem[] {
    return [{ label: 'Catálogo', route: this.backTree }, { label: this.projectTitle(project) }]
  }

  projectTitle(project: IProject): string {
    return displayTitle(project.title)
  }

  description(project: IProject): string {
    return distinctText([project.editorial.description, project.institutional.summary], project.title)
  }

  lede(project: IProject): string {
    return excerpt(distinctText([project.editorial.short_description, project.institutional.summary], project.title, this.description(project)))
  }

  hasUnit(project: IProject): boolean {
    return !!(project.institutional.executing_unit?.name || project.institutional.center?.name)
  }

  hasPeriod(project: IProject): boolean {
    return !!(project.institutional.starts_at || project.institutional.ends_at)
  }

  unit(project: IProject): string {
    return organizationLabel(project)
  }

  period(project: IProject): string {
    return periodLabel(project)
  }

  tone(project: IProject): string {
    return statusTone(project.institutional.status)
  }

  publishedAt(project: IProject): string {
    return project.published_at ? parseProjectDate(project.published_at).toLocaleDateString('pt-BR') : ''
  }

  courseNames(courses: ICourse[]): string {
    return [...new Set(courses.map(course => course.name))].join(', ')
  }

  opportunityCourses(project: IProject): string {
    return this.courseNames(project.opportunities.flatMap(opportunity => opportunity.courses))
  }

  participateEmail(project: IProject): string | null {
    return project.contacts?.find(contact => contact.institutional_email)?.institutional_email ?? null
  }

  hasContactEmail(project: IProject): boolean {
    return this.participateEmail(project) !== null
  }

  private setNotFoundTitle() {
    this.title.setTitle('Projeto não encontrado · PRISMA — UNIRIO')
  }

  private resolveBackUrl(): string {
    const state: unknown = this.router.getCurrentNavigation()?.extras.state ?? history.state
    const url = (state as { catalogueUrl?: unknown } | null)?.catalogueUrl
    return typeof url === 'string' && url.startsWith('/catalogo') ? url : '/catalogo'
  }
}
