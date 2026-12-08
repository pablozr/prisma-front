import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { provideNoopAnimations } from '@angular/platform-browser/animations'
import { of } from 'rxjs'
import { AdminComponent } from './admin.component'
import { AdminService } from '../../services/admin.service'
import { UsersService } from '../../../global/services/users/users.service'

const pagination = { page: 1, page_size: 10, total: 1, total_pages: 1 }
const user = { id: 1, institutional_email: 'fixture@example.invalid', full_name: 'Usuário de teste', role: 'admin', is_active: true, created_at: '2026-01-01', last_login_at: null }

function createComponent(syncRuns: unknown[] = [], overrides: Partial<Record<keyof AdminService, unknown>> = {}) {
  TestBed.configureTestingModule({
    imports: [AdminComponent],
    providers: [provideRouter([]), provideNoopAnimations(),
      { provide: UsersService, useValue: { user$: of({ user }), initialized$: of(true) } },
      { provide: AdminService, useValue: {
        getMetrics: () => Promise.resolve({ total_projects: 0, inactive_projects: 0, total_users: 1, active_users: 1 }),
        listUsers: () => Promise.resolve({ users: [user], pagination }),
        listProjects: () => Promise.resolve({ projects: [], pagination }),
        listSyncRuns: () => Promise.resolve({ sync_runs: syncRuns, pagination }),
        listSyncRunFailures: () => Promise.resolve({ failures: [{ sync_run_id: 1, error_summary: 'x', finished_at: null }], pagination }),
        ...overrides
      } }]
  })
  return TestBed.createComponent(AdminComponent)
}

describe('Administrative interface', () => {
  it('renders the API user and exposes all three administrative tabs', async () => {
    const fixture = createComponent()
    fixture.detectChanges()
    await fixture.whenStable()
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain(user.institutional_email)
    expect(fixture.nativeElement.textContent).toContain(user.full_name)
    const tabs = [...fixture.nativeElement.querySelectorAll('[role="tab"]')] as HTMLElement[]
    expect(tabs.map(tab => tab.textContent?.trim())).toEqual(['Usuários', 'Projetos', 'Sincronizações'])
    tabs[1].click()
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain('Nenhum projeto importado ainda')
    tabs[2].click()
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain('Nenhuma sincronização executada ainda')
    expect(fixture.nativeElement.querySelector('.admin-last-sync').textContent).toContain('Nenhuma execução registrada')
  })

  it('focuses the active tab search field when pressing "/"', async () => {
    const fixture = createComponent()
    fixture.detectChanges()
    await fixture.whenStable()
    fixture.detectChanges()
    const input = fixture.nativeElement.querySelector('input[aria-keyshortcuts="/"]') as HTMLInputElement
    const event = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
    document.dispatchEvent(event)
    expect(event.defaultPrevented).toBeTrue()
    expect(document.activeElement).toBe(input)
  })

  it('shows an error state instead of an empty list when users fail to load, and retries', async () => {
    const listUsers = jasmine.createSpy('listUsers').and.returnValues(Promise.resolve(null), Promise.resolve({ users: [user], pagination }))
    const fixture = createComponent([], { listUsers })
    fixture.detectChanges()
    await fixture.whenStable()
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar os usuários')
    expect(fixture.nativeElement.textContent).not.toContain('Nenhum usuário')
    const retry = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLElement) => b.textContent?.includes('Tentar novamente')) as HTMLElement
    retry.click()
    await fixture.whenStable()
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain(user.institutional_email)
  })

  it('names the searched term and offers to clear it when a user search is empty', async () => {
    const fixture = createComponent([], { listUsers: () => Promise.resolve({ users: [], pagination: { ...pagination, total: 0 } }) })
    fixture.detectChanges()
    await fixture.whenStable()
    fixture.componentInstance.userSearch = 'zzz'
    await fixture.componentInstance.onSearchUsers()
    fixture.detectChanges()
    expect(fixture.nativeElement.textContent).toContain('Nenhum usuário encontrado para “zzz”')
    const clear = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLElement) => b.textContent?.includes('Limpar busca'))
    expect(clear).toBeTruthy()
  })

  describe('with a failed sync run', () => {
    const failedRun = {
      id: 1, source: 'sie', status: 'failed', is_complete: false,
      started_at: '2026-01-01T10:00:00Z', finished_at: '2026-01-01T10:05:00Z', page_size: 100,
      pages_processed: 1, rows_received: 10, projects_upserted: 0, participants_upserted: 0,
      error_summary: 'Falha de teste'
    }

    it('shows the latest sync status in the header and as a badge in the table', async () => {
      const fixture = createComponent([failedRun])
      fixture.detectChanges()
      await fixture.whenStable()
      fixture.detectChanges()
      expect(fixture.nativeElement.querySelector('.admin-last-sync').textContent).toContain('Falhou')
      const tabs = [...fixture.nativeElement.querySelectorAll('[role="tab"]')] as HTMLElement[]
      tabs[2].click()
      fixture.detectChanges()
      expect(fixture.nativeElement.querySelector('.status-badge--danger').textContent).toContain('Falhou')
    })

    it('shows an alert for a failed latest sync with a shortcut to the failures', async () => {
      const fixture = createComponent([failedRun])
      fixture.detectChanges()
      await fixture.whenStable()
      fixture.detectChanges()
      const alert = fixture.nativeElement.querySelector('.admin-alert') as HTMLElement
      expect(alert).toBeTruthy()
      expect(alert.textContent).toContain('Ver falhas')
    })

    it('scrolls to the failure details when opening them', async () => {
      const scroll = spyOn(Element.prototype, 'scrollIntoView')
      const fixture = createComponent([failedRun])
      fixture.detectChanges()
      await fixture.whenStable()
      fixture.detectChanges()
      const tabs = [...fixture.nativeElement.querySelectorAll('[role="tab"]')] as HTMLElement[]
      tabs[2].click()
      fixture.detectChanges()
      const button = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLElement) => b.textContent?.includes('Ver detalhes')) as HTMLElement
      button.click()
      await fixture.whenStable()
      fixture.detectChanges()
      await fixture.whenStable()
      expect(scroll).toHaveBeenCalled()
    })

    it('shows an error state when the failure details cannot be loaded', async () => {
      const fixture = createComponent([failedRun], { listSyncRunFailures: () => Promise.resolve(null) })
      fixture.detectChanges()
      await fixture.whenStable()
      fixture.detectChanges()
      ;([...fixture.nativeElement.querySelectorAll('[role="tab"]')] as HTMLElement[])[2].click()
      fixture.detectChanges()
      await fixture.componentInstance.openSyncRunFailures(1)
      fixture.detectChanges()
      expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar as falhas desta execução')
    })
  })
})
