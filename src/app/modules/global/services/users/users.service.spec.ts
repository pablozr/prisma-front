import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';

import { AUTH_ROUTES } from '../../constants/apiConfig';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), MessageService]
    });
    service = TestBed.inject(UsersService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('signin', () => {
    const credentials = { email: 'a@edu.unirio.br', password: 'Senha123!' };

    async function signinFailingWith(status: number, detail: string) {
      const http = TestBed.inject(HttpTestingController);
      const promise = service.signin(credentials);
      http.expectOne(AUTH_ROUTES.login).flush({ detail }, { status, statusText: 'Error' });
      return promise;
    }

    it('400 marca credenciais inválidas', async () => {
      const result = await signinFailingWith(400, 'E-mail ou senha incorretos');
      expect(result).toEqual({ ok: false, invalidCredentials: true, message: 'E-mail ou senha incorretos' });
    });

    it('403 não marca credenciais inválidas e usa a mensagem do backend', async () => {
      const message = 'O acesso com e-mail e senha é exclusivo da administração.';
      const result = await signinFailingWith(403, message);
      expect(result).toEqual({ ok: false, invalidCredentials: false, message });
    });
  });
});
