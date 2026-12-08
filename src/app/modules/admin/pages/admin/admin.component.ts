import { afterNextRender, Component, DestroyRef, ElementRef, HostListener, inject, Injector, OnInit, ViewChild } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { ActivatedRoute, Router } from '@angular/router'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { TabsModule } from 'primeng/tabs'
import { ButtonModule } from 'primeng/button'
import { InputTextModule } from 'primeng/inputtext'
import { SelectModule } from 'primeng/select'
import { AdminService } from '../../services/admin.service'
import {
  IAdminMetrics,
  IAdminProject,
  IAdminSyncRun,
  IAdminSyncRunFailure,
  IAdminUser,
  IAdminUsersPagination
} from '../../interfaces/IAdmin'
import { AdminTab, ADMIN_TABS } from '../../admin-tabs'

type SyncRunTone = 'success' | 'warn' | 'danger' | 'info' | 'neutral'

const SYNC_RUN_TONES: Record<string, SyncRunTone> = {
  success: 'success',
  partial: 'warn',
  failed: 'danger',
  running: 'info'
}

const PUBLICATION_TONES: Record<string, SyncRunTone> = {
  published: 'success',
  draft: 'warn'
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TabsModule,
    ButtonModule,
    InputTextModule,
    SelectModule
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private adminService = inject(AdminService)
  private destroyRef = inject(DestroyRef)
  private injector = inject(Injector)

  @ViewChild('syncFailures') syncFailuresRef?: ElementRef<HTMLElement>
  @ViewChild('userSearchInput') userSearchInput?: ElementRef<HTMLInputElement>
  @ViewChild('projectSearchInput') projectSearchInput?: ElementRef<HTMLInputElement>

  activeTab: AdminTab = 'usuarios'
  editingUserId: number | null = null
  editingProjectId: number | null = null
  metricsLoading = false
  usersLoading = false
  projectsLoading = false
  syncRunsLoading = false
  syncRunFailuresLoading = false
  savingUserById: Record<number, boolean> = {}
  savingProjectById: Record<number, boolean> = {}

  metrics: IAdminMetrics | null = null
  users: IAdminUser[] = []
  projects: IAdminProject[] = []
  syncRuns: IAdminSyncRun[] = []
  syncRunFailures: IAdminSyncRunFailure[] = []
  selectedSyncRunId: number | null = null
  latestSyncRun: IAdminSyncRun | null = null
  latestSyncLoaded = false
  latestSyncFailed = false
  userDraftById: Record<number, { role: 'admin' | 'professor' | 'tecnico' | 'aluno'; is_active: boolean }> = {}
  projectDraftById: Record<number, { publication_status: 'draft' | 'published' | 'archived'; is_visible: boolean }> = {}

  usersFailed = false
  projectsFailed = false
  syncRunsFailed = false
  syncRunFailuresFailed = false
  usersAppliedSearch = ''
  projectsAppliedSearch = ''

  userSearch = ''
  usersPage = 1
  usersPageSize = 10
  usersPagination: IAdminUsersPagination = { page: 1, page_size: 10, total: 0, total_pages: 0 }

  projectSearch = ''
  projectsPage = 1
  projectsPageSize = 10
  projectsPagination: IAdminUsersPagination = { page: 1, page_size: 10, total: 0, total_pages: 0 }
  syncRunsPage = 1
  syncRunsPageSize = 10
  syncRunsPagination: IAdminUsersPagination = { page: 1, page_size: 10, total: 0, total_pages: 0 }

  readonly roleOptions = [
    { label: 'Admin', value: 'admin' },
    { label: 'Docente', value: 'professor' },
    { label: 'Técnico', value: 'tecnico' },
    { label: 'Aluno', value: 'aluno' }
  ]

  readonly projectStatusOptions = [
    { label: 'Rascunho', value: 'draft' },
    { label: 'Publicado', value: 'published' },
    { label: 'Arquivado', value: 'archived' }
  ]

  async ngOnInit() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const tab = params.get('aba') as AdminTab | null
      this.activeTab = tab && ADMIN_TABS.includes(tab) ? tab : 'usuarios'
    })

    await Promise.all([this.loadMetrics(), this.loadUsers(), this.loadProjects(), this.loadSyncRuns()])
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('pt-BR').format(value)
  }

  private buildUserDraftMap(users: IAdminUser[]) {
    const entries = users.map((user) => [
      user.id,
      {
        role: this.normalizeRole(user.role),
        is_active: user.is_active
      }
    ])

    this.userDraftById = Object.fromEntries(entries)
    this.editingUserId = null
  }

  private normalizeRole(role: string): 'admin' | 'professor' | 'tecnico' | 'aluno' {
    if (role === 'admin' || role === 'tecnico' || role === 'professor' || role === 'aluno') {
      return role
    }
    return 'aluno'
  }

  private normalizeProjectStatus(status: string): 'draft' | 'published' | 'archived' {
    if (status === 'draft' || status === 'published' || status === 'archived') {
      return status
    }
    return 'draft'
  }

  private buildProjectDraftMap(projects: IAdminProject[]) {
    const entries = projects.map((project) => [
      project.id,
      {
        publication_status: this.normalizeProjectStatus(project.publication_status),
        is_visible: project.is_visible
      }
    ])

    this.projectDraftById = Object.fromEntries(entries)
    this.editingProjectId = null
  }

  async loadMetrics() {
    this.metricsLoading = true
    this.metrics = await this.adminService.getMetrics()
    this.metricsLoading = false
  }

  async loadUsers() {
    this.usersLoading = true
    const term = this.userSearch.trim()
    const result = await this.adminService.listUsers(this.usersPage, this.usersPageSize, this.userSearch)
    this.usersLoading = false
    this.usersFailed = !result
    this.usersAppliedSearch = term

    if (!result) {
      this.users = []
      return
    }

    this.users = result.users
    this.usersPagination = result.pagination
    this.buildUserDraftMap(result.users)
  }

  async loadProjects() {
    this.projectsLoading = true
    const term = this.projectSearch.trim()
    const result = await this.adminService.listProjects(this.projectsPage, this.projectsPageSize, this.projectSearch)
    this.projectsLoading = false
    this.projectsFailed = !result
    this.projectsAppliedSearch = term

    if (!result) {
      this.projects = []
      return
    }

    this.projects = result.projects
    this.projectsPagination = result.pagination
    this.buildProjectDraftMap(result.projects)
  }

  async loadSyncRuns() {
    this.syncRunsLoading = true
    const result = await this.adminService.listSyncRuns(this.syncRunsPage, this.syncRunsPageSize)
    this.syncRunsLoading = false
    this.syncRunsFailed = !result

    if (this.syncRunsPage === 1) {
      this.latestSyncLoaded = true
      this.latestSyncFailed = !result
    }

    if (!result) {
      this.syncRuns = []
      this.syncRunFailures = []
      this.selectedSyncRunId = null
      return
    }

    this.syncRuns = result.sync_runs
    this.syncRunsPagination = result.pagination
    if (this.syncRunsPage === 1) this.latestSyncRun = result.sync_runs[0] ?? null
  }

  get failedSyncRun(): IAdminSyncRun | null {
    return this.latestSyncRun?.status === 'failed' ? this.latestSyncRun : null
  }

  selectTab(value: string | number | undefined) {
    const tab = ADMIN_TABS.find((item) => item === value)
    if (!tab) return
    this.activeTab = tab
    void this.router.navigate([], { relativeTo: this.route, queryParams: { aba: tab }, queryParamsHandling: 'merge' })
  }

  async showSyncFailures() {
    if (!this.latestSyncRun) return
    this.selectTab('sincronizacoes')
    await this.openSyncRunFailures(this.latestSyncRun.id)
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent) {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target as HTMLElement | null
    if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return

    const input = this.activeTab === 'usuarios' ? this.userSearchInput : this.activeTab === 'projetos' ? this.projectSearchInput : undefined
    if (!input) return
    event.preventDefault()
    input.nativeElement.focus()
  }

  startEditUser(user: IAdminUser) {
    this.editingUserId = user.id
  }

  cancelEditUser(user: IAdminUser) {
    this.userDraftById[user.id] = { role: this.normalizeRole(user.role), is_active: user.is_active }
    this.editingUserId = null
  }

  startEditProject(project: IAdminProject) {
    this.editingProjectId = project.id
  }

  cancelEditProject(project: IAdminProject) {
    this.projectDraftById[project.id] = {
      publication_status: this.normalizeProjectStatus(project.publication_status),
      is_visible: project.is_visible
    }
    this.editingProjectId = null
  }

  roleLabel(role: string): string {
    return this.roleOptions.find((option) => option.value === role)?.label ?? role
  }

  publicationLabel(status: string): string {
    return this.projectStatusOptions.find((option) => option.value === status)?.label ?? status
  }

  publicationTone(status: string): SyncRunTone {
    return PUBLICATION_TONES[status] ?? 'neutral'
  }

  async onSearchUsers() {
    this.usersPage = 1
    await this.loadUsers()
  }

  async clearUserSearch() {
    this.userSearch = ''
    await this.onSearchUsers()
    this.userSearchInput?.nativeElement.focus()
  }

  async onUsersPageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > this.usersPagination.total_pages || nextPage === this.usersPage) {
      return
    }

    this.usersPage = nextPage
    await this.loadUsers()
  }

  async onSearchProjects() {
    this.projectsPage = 1
    await this.loadProjects()
  }

  async clearProjectSearch() {
    this.projectSearch = ''
    await this.onSearchProjects()
    this.projectSearchInput?.nativeElement.focus()
  }

  async onProjectsPageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > this.projectsPagination.total_pages || nextPage === this.projectsPage) {
      return
    }

    this.projectsPage = nextPage
    await this.loadProjects()
  }

  async onSyncRunsPageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > this.syncRunsPagination.total_pages || nextPage === this.syncRunsPage) {
      return
    }

    this.syncRunsPage = nextPage
    await this.loadSyncRuns()
  }

  async openSyncRunFailures(syncRunId: number) {
    this.selectedSyncRunId = syncRunId
    this.syncRunFailuresLoading = true
    const result = await this.adminService.listSyncRunFailures(syncRunId)
    this.syncRunFailuresFailed = !result
    this.syncRunFailures = result?.failures ?? []
    this.syncRunFailuresLoading = false
    // Rola só depois de renderizar a lista: rolar antes, o layout cresce e interrompe a rolagem suave.
    afterNextRender(() => this.scrollToFailures(), { injector: this.injector })
  }

  async retrySyncRunFailures() {
    if (this.selectedSyncRunId !== null) await this.openSyncRunFailures(this.selectedSyncRunId)
  }

  private scrollToFailures() {
    const el = this.syncFailuresRef?.nativeElement
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.focus({ preventScroll: true })
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  hasUserChanges(user: IAdminUser): boolean {
    const draft = this.userDraftById[user.id]
    if (!draft) return false

    return draft.role !== this.normalizeRole(user.role) || draft.is_active !== user.is_active
  }

  hasProjectChanges(project: IAdminProject): boolean {
    const draft = this.projectDraftById[project.id]
    if (!draft) return false

    return draft.publication_status !== this.normalizeProjectStatus(project.publication_status) || draft.is_visible !== project.is_visible
  }

  async saveUser(user: IAdminUser) {
    const draft = this.userDraftById[user.id]
    if (!draft || !this.hasUserChanges(user)) return

    this.savingUserById[user.id] = true
    const updated = await this.adminService.updateUser(user.id, {
      role: draft.role,
      is_active: draft.is_active
    })
    this.savingUserById[user.id] = false

    if (!updated) return

    this.users = this.users.map((item) => (item.id === user.id ? updated : item))
    this.userDraftById[user.id] = {
      role: this.normalizeRole(updated.role),
      is_active: updated.is_active
    }
    this.editingUserId = null
  }

  async saveProject(project: IAdminProject) {
    const draft = this.projectDraftById[project.id]
    if (!draft || !this.hasProjectChanges(project)) return

    this.savingProjectById[project.id] = true
    const updated = await this.adminService.updateProject(project.id, {
      publication_status: draft.publication_status,
      is_visible: draft.is_visible
    })
    this.savingProjectById[project.id] = false

    if (!updated) return

    this.projects = this.projects.map((item) => (item.id === project.id ? { ...item, ...updated } : item))
    this.projectDraftById[project.id] = {
      publication_status: this.normalizeProjectStatus(updated.publication_status),
      is_visible: updated.is_visible
    }
    this.editingProjectId = null
  }

  syncRunStatusLabel(status: string): string {
    return ({ running: 'Em andamento', success: 'Concluída', partial: 'Concluída com pendências', failed: 'Falhou' }[status] ?? status)
  }

  syncRunStatusTone(status: string): SyncRunTone {
    return SYNC_RUN_TONES[status] ?? 'neutral'
  }

  managerSourceLabel(source: string): string {
    return ({ coordinator: 'coordenador(a)', server_participant: 'servidor(a) participante' }[source] ?? source)
  }

  syncSourceLabel(source: string): string {
    return ['sie', 'sie_api'].includes(source.toLowerCase()) ? 'SIE' : source
  }

  formatFailureSummary(summary: string | null): string {
    if (!summary) return 'Sem falha registrada.'

    const sanitized = summary
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\b\d{3}[.\s-]?\d{3}[.\s-]?\d{3}-?\d{2}\b/g, '[CPF removido]')
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[e-mail removido]')
      .replace(/\s+/g, ' ')
      .trim()

    return sanitized ? sanitized.slice(0, 500) : 'Sem falha registrada.'
  }
}
