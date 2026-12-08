import { TestBed } from '@angular/core/testing'
import { ActivatedRouteSnapshot, Router, UrlTree, convertToParamMap, provideRouter } from '@angular/router'
import { legacyProjectRedirectGuard } from './legacy-project-redirect.guard'

function run(params: Record<string, string>) {
  const route = { queryParamMap: convertToParamMap(params) } as ActivatedRouteSnapshot
  return TestBed.runInInjectionContext(() => legacyProjectRedirectGuard(route, {} as never))
}

describe('legacyProjectRedirectGuard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }))

  it('redirects ?projeto=42 to /catalogo/42', () => {
    const result = run({ projeto: '42' })

    expect(result instanceof UrlTree).toBeTrue()
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/catalogo/42')
  })

  it('lets invalid or missing values through', () => {
    expect(run({ projeto: 'abc' })).toBeTrue()
    expect(run({})).toBeTrue()
  })
})
