import { inject } from '@angular/core'
import { CanActivateFn, Router } from '@angular/router'
import { parsePositiveInt } from '../utils/catalogue-url.utils'

export const legacyProjectRedirectGuard: CanActivateFn = route => {
  const id = parsePositiveInt(route.queryParamMap.get('projeto'))
  return id === null ? true : inject(Router).createUrlTree(['/catalogo', id])
}
