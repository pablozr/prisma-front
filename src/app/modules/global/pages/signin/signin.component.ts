import { Component, DestroyRef, OnInit, inject } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { InputTextModule } from 'primeng/inputtext'
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms'
import { ButtonModule } from 'primeng/button'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { AUTH_HERO_IMAGE_PATH } from '../../constants/authHeroImagePath'
import { ButtonThemeComponent } from '../../components/button-theme/button-theme.component'
import { AuthHeroCaptionComponent } from '../../components/auth-hero-caption/auth-hero-caption.component'
import { LoadingComponent } from '../../components/loading/loading.component'
import { UsersService } from '../../services/users/users.service'
import { RippleModule } from 'primeng/ripple'
import { AUTH_ROUTES } from '../../constants/apiConfig'
import { sanitizeReturnUrl } from '../../utils/return-url.utils'

type SigninTab = 'community' | 'admin'

type LoginError = {
  title: string
  message: string
}

const LOGIN_ERROR_TOASTS: Record<string, LoginError> = {
  google_auth_failed: {
    title: 'Falha na autenticação Google',
    message: 'Não foi possível autenticar com Google. Verifique se você usou uma conta institucional da UNIRIO.'
  },
  google_auth_cancelled: {
    title: 'Login Google cancelado',
    message: 'A autenticação com Google foi cancelada. Tente novamente para continuar.'
  }
}

const DEFAULT_LOGIN_ERROR_TOAST: LoginError = {
  title: 'Não foi possível entrar',
  message: 'Ocorreu um erro durante a autenticação. Tente novamente em instantes.'
}

const noEdgeWhitespace: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string | null
  if (!value) return null
  return value === value.trim() ? null : { whitespaceEdges: true }
}

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [InputTextModule, ButtonModule, ReactiveFormsModule, LoadingComponent, ButtonThemeComponent, AuthHeroCaptionComponent, RippleModule, RouterLink],
  templateUrl: './signin.component.html',
  styleUrl: './signin.component.scss',
})
export class SigninComponent implements OnInit {
  private readonly route = inject(ActivatedRoute)
  private router = inject(Router)
  usersServices = inject(UsersService)
  private destroyRef = inject(DestroyRef)

  readonly authHeroSrc = AUTH_HERO_IMAGE_PATH

  isLoading = false
  loginForm!: FormGroup
  credentialsInvalid = false
  formError: string | null = null
  googleError: LoginError | null = null
  visiblePassword = false
  activeTab: SigninTab = 'community'
  googleLoginLoading = false
  private returnUrl: string | null = null

  ngOnInit() {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(254), noEdgeWhitespace]),
      password: new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(128), noEdgeWhitespace])
    })

    this.loginForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.formError = null
      this.credentialsInvalid = false
    })

    this.returnUrl = sanitizeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'))

    const loginError = this.route.snapshot.queryParamMap.get('error')
    if (loginError) {
      const errorToast = LOGIN_ERROR_TOASTS[loginError] ?? DEFAULT_LOGIN_ERROR_TOAST
      this.googleError = errorToast
      this.activeTab = 'community'
      this.googleLoginLoading = false
      const remaining = new URLSearchParams(window.location.search)
      remaining.delete('error')
      const query = remaining.toString()
      window.history.replaceState({}, document.title, window.location.pathname + (query ? `?${query}` : ''))
    }
  }

  setTab(tab: SigninTab) {
    if (this.activeTab === tab) return
    this.activeTab = tab
    this.formError = null
    this.credentialsInvalid = false
    this.googleError = null
    if (tab === 'admin') {
      this.googleLoginLoading = false
    }
  }

  fieldInvalid(name: 'email' | 'password'): boolean {
    const control = this.loginForm.get(name)
    return this.credentialsInvalid || (!!control && control.invalid && control.touched)
  }

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched()
      this.formError = 'Use um e-mail válido e uma senha entre 8 e 128 caracteres, sem espaços nas extremidades.'
      return
    }
    this.isLoading = true
    const email = (this.loginForm.value.email as string).trim().toLowerCase()
    const password = (this.loginForm.value.password as string).trim()
    const result = await this.usersServices.signin({ email, password })
    this.isLoading = false

    if (result.ok) {
      this.router.navigateByUrl(this.returnUrl ?? this.usersServices.getDefaultRoute())
      return
    }
    this.credentialsInvalid = result.invalidCredentials
    this.formError = result.message
  }

  togglePassword() {
    this.visiblePassword = !this.visiblePassword
  }

  loginWithGoogle() {
    if (this.googleLoginLoading) {
      return
    }

    this.googleLoginLoading = true
    window.location.href = AUTH_ROUTES.googleStart + (this.returnUrl ? `?return_url=${encodeURIComponent(this.returnUrl)}` : '')
  }
}
