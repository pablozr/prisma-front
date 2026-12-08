import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { of } from 'rxjs'
import { ShellNavComponent } from './shell-nav.component'
import { UsersService } from '../../services/users/users.service'

function render(role: string) {
  TestBed.configureTestingModule({
    imports: [ShellNavComponent],
    providers: [provideRouter([]), { provide: UsersService, useValue: { user$: of({ user: { role } }) } }]
  })
  const fixture = TestBed.createComponent(ShellNavComponent)
  fixture.detectChanges()
  return (fixture.nativeElement as HTMLElement).querySelectorAll('a')
}

describe('ShellNavComponent', () => {
  it('shows all six links to an admin', () => {
    const links = render('admin')
    expect(Array.from(links).map(link => link.textContent?.trim())).toEqual([
      'Meus projetos',
      'Visão geral',
      'Usuários',
      'Projetos',
      'Sincronizações',
      'Ver catálogo público'
    ])
  })

  it('shows a professor only their projects and the public catalogue', () => {
    const links = render('professor')
    expect(Array.from(links).map(link => link.textContent?.trim())).toEqual(['Meus projetos', 'Ver catálogo público'])
  })
})
