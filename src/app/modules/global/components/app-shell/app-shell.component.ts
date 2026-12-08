import { Component, DestroyRef, inject } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router, RouterOutlet } from '@angular/router'
import { DrawerModule } from 'primeng/drawer'
import { filter } from 'rxjs/operators'
import { HeaderComponent } from '../header/header.component'
import { ShellNavComponent } from '../shell-nav/shell-nav.component'

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, DrawerModule, HeaderComponent, ShellNavComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss'
})
export class AppShellComponent {
  private router = inject(Router)
  private destroyRef = inject(DestroyRef)

  menuOpen = false

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.menuOpen = false
      })
  }
}
