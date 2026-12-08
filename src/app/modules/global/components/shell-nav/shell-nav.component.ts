import { Component, DestroyRef, EventEmitter, OnInit, Output, inject } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router, RouterLink } from '@angular/router'
import { filter } from 'rxjs/operators'
import { UsersService } from '../../services/users/users.service'
import { ADMIN_TABS, AdminTab } from '../../../admin/admin-tabs'

interface IShellLink {
  label: string
  path: string
  aba?: string
}

interface IShellGroup {
  label: string
  links: IShellLink[]
}

@Component({
  selector: 'app-shell-nav',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './shell-nav.component.html',
  styleUrl: './shell-nav.component.scss'
})
export class ShellNavComponent implements OnInit {
  private usersService = inject(UsersService)
  private router = inject(Router)
  private destroyRef = inject(DestroyRef)

  @Output() navigate = new EventEmitter<void>()

  role: string | null = null
  currentUrl = this.router.url

  ngOnInit() {
    this.usersService.user$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data => {
      this.role = data?.user?.role ?? null
    })
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed(this.destroyRef))
      .subscribe(event => {
        this.currentUrl = (event as NavigationEnd).urlAfterRedirects
      })
  }

  get groups(): IShellGroup[] {
    const groups: IShellGroup[] = []
    if (['professor', 'tecnico', 'admin'].includes(this.role ?? '')) {
      groups.push({ label: 'Gestão', links: [{ label: 'Meus projetos', path: '/my-projects' }] })
    }
    if (this.role === 'admin') {
      groups.push({
        label: 'Administração',
        links: [
          { label: 'Visão geral', path: '/admin' },
          { label: 'Usuários', path: '/admin', aba: 'usuarios' },
          { label: 'Projetos', path: '/admin', aba: 'projetos' },
          { label: 'Sincronizações', path: '/admin', aba: 'sincronizacoes' }
        ]
      })
    }
    groups.push({ label: 'Site', links: [{ label: 'Ver catálogo público', path: '/catalogo' }] })
    return groups
  }

  queryParams(link: IShellLink): Record<string, string> | null {
    return link.aba ? { aba: link.aba } : null
  }

  isActive(link: IShellLink): boolean {
    const tree = this.router.parseUrl(this.currentUrl)
    const segments = tree.root.children['primary']?.segments.map(segment => segment.path).join('/') ?? ''
    if (`/${segments}` !== link.path) return false
    if (link.path !== '/admin') return true
    const aba = tree.queryParams['aba']
    return link.aba ? aba === link.aba : !ADMIN_TABS.includes(aba as AdminTab)
  }
}
