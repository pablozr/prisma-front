import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { ProjectRowComponent } from './project-row.component'
import { IProject } from '../../interfaces/IProject'

function buildProject(overrides: Partial<IProject> = {}): IProject {
  return {
    id: 7,
    sie_project_id: 70,
    process_code: '2024/0007',
    title: 'Projeto de teste',
    contacts: [{ full_name: 'Ana Souza', institutional_email: 'ana@unirio.br', role: 'Coordenador' }],
    institutional: {
      summary: 'Resumo institucional',
      type: 'Pesquisa',
      status: 'Em andamento',
      starts_at: '2023-03-01',
      ends_at: '2025-12-31',
      center: { id: 1, name: 'Centro A', unit_type: 'centro' },
      executing_unit: null
    },
    editorial: { short_description: 'Descrição curta', description: '', areas: [], courses: [], cover: null },
    opportunities: [],
    published_at: '2024-01-01',
    ...overrides
  } as unknown as IProject
}

function render(project: IProject): HTMLElement {
  const fixture = TestBed.createComponent(ProjectRowComponent)
  fixture.componentRef.setInput('project', project)
  fixture.detectChanges()
  return fixture.nativeElement
}

describe('ProjectRowComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [ProjectRowComponent], providers: [provideRouter([])] }))

  it('links the title to the project detail page', () => {
    const link = render(buildProject()).querySelector('.project-row__title a')
    expect(link?.getAttribute('href')).toBe('/catalogo/7')
  })

  it('shows the project status in the meta line after the type', () => {
    const meta = render(buildProject()).querySelector('.project-row__meta')
    expect(meta?.querySelector('.project-row__status')?.textContent).toBe('Em andamento')
    expect(meta?.textContent).toContain('Em andamento')
  })

  it('hides the description when it only repeats the title', () => {
    const project = buildProject({
      title: 'MONITORIA DE CÁLCULO I',
      institutional: { ...buildProject().institutional, summary: 'Monitoria de cálculo I.' },
      editorial: { short_description: '', description: '', areas: [], courses: [], cover: null }
    } as unknown as Partial<IProject>)
    expect(render(project).querySelector('.project-row__desc')).toBeNull()
  })

  it('falls back to the summary when the short description repeats the title', () => {
    const project = buildProject({
      title: 'Projeto de teste',
      editorial: { short_description: 'projeto de teste.', description: '', areas: [], courses: [], cover: null }
    } as unknown as Partial<IProject>)
    expect(render(project).querySelector('.project-row__desc')?.textContent).toContain('Resumo institucional')
  })

  it('shows open enrolment instead of the cover when there are opportunities', () => {
    const project = buildProject({
      opportunities: [{ id: 1, description: 'Bolsa', courses: [] }],
      editorial: { short_description: '', description: '', areas: [], courses: [], cover: { image_url: 'x.jpg', alt_text: 'capa' } }
    } as unknown as Partial<IProject>)
    const el = render(project)
    expect(el.textContent).toContain('Inscrições abertas')
    expect(el.textContent).toContain('1 oportunidade')
    expect(el.querySelector('img')).toBeNull()
  })

  it('shows neither enrolment nor image without opportunities and cover', () => {
    const el = render(buildProject())
    expect(el.textContent).not.toContain('Inscrições abertas')
    expect(el.querySelector('img')).toBeNull()
    expect(el.querySelector('.project-row__side')).toBeNull()
  })

  it('normalizes all-caps titles', () => {
    const link = render(buildProject({ title: ': PROJETO EM CAIXA ALTA NA UNIRIO' })).querySelector('.project-row__title a')
    expect(link?.textContent?.trim()).toBe('Projeto em caixa alta na UNIRIO')
  })

  it('shows type, years, unit and coordinator in one meta line without the process code', () => {
    const meta = render(buildProject()).querySelector('.project-row__meta')?.textContent ?? ''
    for (const part of ['Pesquisa', '2023–2025', 'Centro A', 'Ana Souza']) expect(meta).toContain(part)
    expect(meta).not.toContain('2024/0007')
  })
})
