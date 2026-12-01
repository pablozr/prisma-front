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
      spyOn(cmp.usersServices, 'signin').and.resolveTo({} as any);
      const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      cmp.loginForm.setValue({ email: 'a@unirio.br', password: '12345678' });

      await cmp.onSubmit();

      expect(navigate).toHaveBeenCalledWith('/catalogo?q=saude');
    });

    it('ignora returnUrl externo e usa a rota padrão', async () => {
      const cmp = createWithReturnUrl('https://evil.com');
      spyOn(cmp.usersServices, 'signin').and.resolveTo({} as any);
      spyOn(cmp.usersServices, 'getDefaultRoute').and.returnValue('/home');
      const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      cmp.loginForm.setValue({ email: 'a@unirio.br', password: '12345678' });

      await cmp.onSubmit();

      expect(navigate).toHaveBeenCalledWith('/home');
    });
  });
});
