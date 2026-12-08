import { Component } from '@angular/core'
import { Router, RouterOutlet, RouterLink } from '@angular/router'
import { PrimeNG } from 'primeng/config'
import { ToastModule } from 'primeng/toast'
import { HelpFabComponent } from './modules/global/components/help-fab/help-fab.component'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastModule, HelpFabComponent, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'PRISMA — UNIRIO'

  private readonly fabHiddenPrefixes = ['/signin']

  constructor(
    private primeng: PrimeNG,
    private router: Router
  ) {}

  private get currentPath(): string {
    return this.router.url.split('?')[0].split('#')[0]
  }

  get showHelpFab(): boolean {
    return !this.fabHiddenPrefixes.some(prefix => this.currentPath.startsWith(prefix))
  }

  get inShell(): boolean {
    const path = this.currentPath
    return path.startsWith('/admin') || path.startsWith('/my-projects')
  }

  ngOnInit() {
    this.primeng.ripple.set(true)
  }
}
