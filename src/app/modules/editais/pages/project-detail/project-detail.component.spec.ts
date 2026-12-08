import { TestBed } from '@angular/core/testing'
import { HttpErrorResponse } from '@angular/common/http'
import { Title } from '@angular/platform-browser'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { provideNoopAnimations } from '@angular/platform-browser/animations'
import { of, throwError } from 'rxjs'
import { ProjectDetailComponent } from './project-detail.component'
import { ProjectsService } from '../../services/projects/projects.service'
import { UsersService } from '../../../global/services/users/users.service'
import { IProject } from '../../interfaces/IProject'

const project = {
  id: 7,
  sie_project_id: 70,
  process_code: '2024/0007',
  title: 'Projeto de teste',
  contacts: [{ full_name: 'Ana Souza', institutional_email: 'ana@unirio.br', role: 'professor' }],
  institutional: {
    summary: 'Resumo institucional',
    type: 'Pesquisa',
    status: 'Em andamento',
    starts_at: '2023-03-01',
    ends_at: '2025-12-31',
    center: { id: 1, name: 'Centro A', unit_type: 'centro' },
    executing_unit: null
  },
  editorial: { short_description: 'Descrição curta', description: 'Texto longo', areas: [{ id: 3, name: 'Saúde', slug: 'saude' }], courses: [], cover: null },
  opportunities: [{ id: 1, description: 'Bolsa de iniciação', courses: [{ id: 1, name: 'Enfermagem', code: null, offering_unit: null }] }],
  published_at: '2024-01-01'
} as unknown as IProject

describe('ProjectDetailComponent', () => {
  let projects: jasmine.SpyObj<ProjectsService>

  function setup(details$: ReturnType<ProjectsService['getProjectDetails']>) {
    projects = jasmine.createSpyObj<ProjectsService>('ProjectsService', ['getProjectDetails'])
    projects.getProjectDetails.and.returnValue(details$)
    TestBed.configureTestingModule({
      imports: [ProjectDetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: '7' })) } },
        { provide: UsersService, useValue: { user$: of(null), initialized$: of(true) } },
        { provide: ProjectsService, useValue: projects }
      ]
    })
    const fixture = TestBed.createComponent(ProjectDetailComponent)
    fixture.detectChanges()
    return fixture.nativeElement as HTMLElement
  }

  it('renders the project and sets the document title', () => {
    const element = setup(of(project))

    expect(element.querySelector('h1')?.textContent).toContain('Projeto de teste')
    expect(TestBed.inject(Title).getTitle()).toBe('Projeto de teste · PRISMA — UNIRIO')
    expect(element.querySelector('.detail-callout__link')?.textContent).toContain('Como participar')
  })

  it('cleans the title and shortens the lede', () => {
    const element = setup(of({
      ...project,
      title: ': PROJETO DE TESTE EM CAIXA ALTA',
      editorial: { ...project.editorial, short_description: 'palavra '.repeat(50), description: 'Texto completo do projeto' }
    } as IProject))
    const lede = element.querySelector('.detail-lede')?.textContent ?? ''

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Projeto de teste em caixa alta')
    expect(TestBed.inject(Title).getTitle()).toBe('Projeto de teste em caixa alta · PRISMA — UNIRIO')
    expect(lede.endsWith('…')).toBeTrue()
    expect(lede.length).toBeLessThanOrEqual(241)
    expect(element.querySelector('.detail-body')?.textContent).toContain('Texto completo do projeto')
  })

  it('shows the not-found state on a 404', () => {
    const element = setup(throwError(() => new HttpErrorResponse({ status: 404 })))

    expect(element.querySelector('.portal-state h2')?.textContent).toContain('Projeto não encontrado')
  })

  it('treats the API 400 for an unknown id as not found', () => {
    const element = setup(throwError(() => new HttpErrorResponse({ status: 400 })))

    expect(element.querySelector('.portal-state h2')?.textContent).toContain('Projeto não encontrado')
  })

  it('shows discreet placeholders for missing fields', () => {
    const element = setup(of({
      ...project,
      contacts: [],
      institutional: { ...project.institutional, summary: null, status: null, starts_at: null, ends_at: null, center: null, executing_unit: null },
      editorial: { ...project.editorial, short_description: null, description: null, areas: [] }
    } as unknown as IProject))

    expect(element.querySelectorAll('.detail-facts .detail-missing').length).toBe(6)
    const labels = Array.from(element.querySelectorAll('.detail-facts dt')).map(dt => dt.textContent?.trim())
    expect(labels).toContain('Áreas')
    expect(labels).toContain('Cursos relacionados')
    expect(element.textContent).toContain('Este projeto ainda não tem descrição publicada')
  })

  it('shows the coordinator name without a mailto link when the e-mail is missing', () => {
    const element = setup(of({
      ...project,
      contacts: [{ full_name: 'Ana Souza', institutional_email: null, role: 'professor' }]
    } as unknown as IProject))

    expect(element.textContent).toContain('Ana Souza')
    expect(element.querySelector('.detail-facts a[href^="mailto:"]')).toBeNull()
    expect(element.querySelector('.detail-facts .detail-missing')?.textContent).toContain('Contato não informado')
    expect(Array.from(element.querySelectorAll('.detail-facts dt')).map(dt => dt.textContent?.trim())).toContain('Centro / Unidade')
  })

  it('omits lede, body and callout for a typical monitoria without description or opportunities', () => {
    const element = setup(of({
      ...project,
      title: 'MONITORIA DE CÁLCULO I',
      institutional: { ...project.institutional, summary: 'Monitoria de Cálculo I.' },
      editorial: { ...project.editorial, short_description: null, description: null },
      opportunities: []
    } as unknown as IProject))

    expect(element.querySelector('.detail-lede')).toBeNull()
    expect(element.querySelector('.detail-body')).toBeNull()
    expect(element.textContent).toContain('ainda não tem descrição publicada')
    expect(element.querySelector('#oportunidades')?.textContent).toContain('Nenhuma oportunidade com inscrições abertas')
    expect(element.querySelector('.detail-grid')?.classList.contains('detail-grid--with-callout')).toBeFalse()
    expect(element.querySelector('.detail-callout')).toBeNull()
  })

  it('shows a summary that differs from the title in the body, without a lede', () => {
    const element = setup(of({
      ...project,
      editorial: { ...project.editorial, short_description: null, description: null }
    } as unknown as IProject))

    expect(element.querySelector('.detail-body')?.textContent).toContain('Resumo institucional')
    expect(element.querySelector('.detail-lede')).toBeNull()
  })

  it('links related courses to the catalogue filter', () => {
    const element = setup(of({
      ...project,
      editorial: { ...project.editorial, courses: [{ id: 1, name: 'Enfermagem', code: null, offering_unit: null }] }
    } as unknown as IProject))
    const link = element.querySelector('.detail-facts a[href="/catalogo?curso=1"]')

    expect(link?.textContent).toContain('Enfermagem')
  })

  it('keeps the callout layout and omits the missing-contact note when the e-mail exists', () => {
    const element = setup(of(project))

    expect(element.textContent).not.toContain('Contato não informado')
    expect(element.querySelector('.detail-grid')?.classList.contains('detail-grid--with-callout')).toBeTrue()
  })

  it('shows the error state and retries the request', () => {
    const element = setup(throwError(() => new HttpErrorResponse({ status: 500 })))

    expect(element.textContent).toContain('Não foi possível carregar o projeto')
    const retry = Array.from(element.querySelectorAll('button')).find(button => button.textContent?.includes('Tentar novamente'))
    retry?.click()
    expect(projects.getProjectDetails).toHaveBeenCalledTimes(2)
  })

  it('falls back to a placeholder when the title is empty', () => {
    const element = setup(of({ ...project, title: '' } as IProject))

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Projeto sem título')
  })
})
