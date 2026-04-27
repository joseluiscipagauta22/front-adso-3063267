import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const moduleGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);

  // 1. Obtenemos el nombre del módulo (con un fallback vacío si es undefined)
  const requiredModule = route.data['module'] as string;

  // 2. SI LA RUTA NO TIENE 'module' DEFINIDO, dejamos pasar 
  // (O puedes decidir bloquear, pero para Dashboard debe ser flexible)
  if (!requiredModule) {
    return true; 
  }

  // 3. Ahora sí, validamos con seguridad
  const hasAccess = authService.userModules().includes(requiredModule.toLowerCase());

  if (hasAccess) {
    return true;
  }

  console.warn(`Acceso denegado al módulo: ${requiredModule}`);
  router.navigate(['/dashboard']); 
  return false;
};