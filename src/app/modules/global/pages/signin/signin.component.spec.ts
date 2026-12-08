import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { MessageService } from 'primeng/api';

import { SigninComponent } from './signin.component';

describe('SigninComponent', () => {
  let component: SigninComponent;
  let fixture: ComponentFixture<SigninComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SigninComponent],
      providers: [provideHttpClient(), provideRouter([]), MessageService]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SigninComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('returnUrl', () => {
    function createWithReturnUrl(returnUrl: string) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [SigninComponent],
        providers: [
          provideHttpClient(),
          provideRouter([]),
          MessageService,
          { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ returnUrl }) } } }
        ]
      });
      const f = TestBed.createComponent(SigninComponent);
      f.detectChanges();
      return f.componentInstance;
    }

    it('navega para o returnUrl válido após login', async () => {
      const cmp = createWithReturnUrl('/catalogo?q=saude');
      spyOn(cmp.usersServices, 'signin').and.resolveTo({ ok: true });
      const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      cmp.loginForm.setValue({ email: 'a@unirio.br', password: '12345678' });

      await cmp.onSubmit();

      expect(navigate).toHaveBeenCalledWith('/catalogo?q=saude');
    });

    it('ignora returnUrl externo e usa a rota padrão', async () => {
      const cmp = createWithReturnUrl('https://evil.com');
      spyOn(cmp.usersServices, 'signin').and.resolveTo({ ok: true });
      spyOn(cmp.usersServices, 'getDefaultRoute').and.returnValue('/home');
      const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      cmp.loginForm.setValue({ email: 'a@unirio.br', password: '12345678' });

      await cmp.onSubmit();

      expect(navigate).toHaveBeenCalledWith('/home');
    });
  });

  describe('erros inline', () => {
    async function submitWithInvalidCredentials() {
      const add = spyOn(TestBed.inject(MessageService), 'add');
      spyOn(component.usersServices, 'signin').and.resolveTo({
        ok: false,
        invalidCredentials: true,
        message: 'Email ou senha incorretos'
      });
      component.setTab('admin');
      fixture.detectChanges();
      component.loginForm.setValue({ email: 'a@unirio.br', password: '12345678' });
      await component.onSubmit();
      fixture.detectChanges();
      return add;
    }

    it('marca os dois campos e mostra a mensagem inline sem toast', async () => {
      const add = await submitWithInvalidCredentials();
      const el: HTMLElement = fixture.nativeElement;

      expect(el.querySelector('#email')?.getAttribute('aria-invalid')).toBe('true');
      expect(el.querySelector('#password')?.getAttribute('aria-invalid')).toBe('true');
      expect(el.querySelector('#signin-error')?.textContent).toContain('Email ou senha incorretos');
      expect(add).not.toHaveBeenCalled();
    });

    it('limpa o erro quando o formulário muda', async () => {
      await submitWithInvalidCredentials();
      expect(component.formError).not.toBeNull();

      component.loginForm.patchValue({ password: 'outra-senha' });

      expect(component.formError).toBeNull();
      expect(component.credentialsInvalid).toBeFalse();
    });

    it('mostra o erro do Google inline', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [SigninComponent],
        providers: [
          provideHttpClient(),
          provideRouter([]),
          MessageService,
          { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ error: 'google_auth_failed' }) } } }
        ]
      });
      const f = TestBed.createComponent(SigninComponent);
      f.detectChanges();

      expect(f.nativeElement.textContent).toContain('Falha na autenticação Google');
    });
  });
});
