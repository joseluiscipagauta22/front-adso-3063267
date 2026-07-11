import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { LoginInterface } from '../../auth/interfaces/login';
import { Router } from '@angular/router';
import { RoleModel } from '../../features/roles/models/roles.model';

// export interface Module {
//   id: number;
//   name: string;
//   description: string;
// }

// export interface Role {
//   id?: number;
//   name: string;
//   description: string;
//   modules: Module[]; // Los módulos a los que este rol da acceso
// }

export interface User {
  id: number;
  name: string;
  lastName: string;
  docType: string;
  docNumber: string;
  email: string;
  isActive: boolean;
  roles: RoleModel[]; // Nota que es un array según tu JSON
}

export interface AuthResponse {
  access_token: string; // Coincide con el snake_case de tu backend
  user: User;
}


@Injectable({
  providedIn: 'root',
})
export class Auth {

  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API_URL = 'http://localhost:3000/auth';

  // 1. Estado privado (Signal) - Almacena el objeto completo del back
  private _authStatus = signal<AuthResponse | null>(null);

  // 2. Selectores públicos (Computed) - Reaccionan automáticamente
  public currentUser = computed(() => this._authStatus()?.user);
  public isAuthenticated = computed(() => !!this._authStatus());


  public userModules = computed(() => {
    const user = this._authStatus()?.user;
    if (!user) return [];

    const allModules = user.roles.flatMap(r =>
      r.modules.map(m => m.name.toLowerCase().trim()) // Normalizamos
    );

    return [...new Set(allModules)];
  });

  /** Método principal de Login */
  public login(credentials: LoginInterface): Observable<AuthResponse> {
    // LIMPIEZA PREVENTIVA
    localStorage.clear();

    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap((response) => {
        // Guardamos datos nuevos
        console.log('mi', response);

        localStorage.setItem('token', response.access_token);
        this._authStatus.set(response);
      })
    );
  }

  public logout(): void {
    localStorage.clear();
    // 2. Resetear el Signal de estado
    this._authStatus.set(null);
    this.router.navigateByUrl('/auth');
  }

  public checkAuthStatus(): Observable<boolean> {
    const token = localStorage.getItem('token');
    if (!token) return of(false);

    return this.http.get<AuthResponse>(`${this.API_URL}/check-status`).pipe(
      tap((response) => {
        console.log('Validando sesión de:', response.user);
        this._authStatus.set(response);
        // Solo actualiza el token si el servidor generó uno nuevo
        localStorage.setItem('token', response.access_token);
      }),
      map(() => true),
      catchError(() => {
        this.logout();
        return of(false);
      })
    );
  }

  /** * Actualiza el rol del usuario actual en el estado global 
 * para que el menú (userModules) reaccione al instante.
 */
  public updateLocalUserRole(updatedRole: RoleModel): void {
    const currentStatus = this._authStatus();
    if (!currentStatus || !currentStatus.user) return;

    // Actualizamos el array de roles del usuario
    const updatedUser: User = {
      ...currentStatus.user,
      roles: currentStatus.user.roles.map(r =>
        r.id === updatedRole.id ? updatedRole : r
      )
    };

    // Seteamos el nuevo estado (esto dispara automáticamente userModules)
    this._authStatus.set({
      ...currentStatus,
      user: updatedUser
    });
  }

  // auth.service.ts

  public updateCurrentUser(updatedUser: User): void {
    const currentStatus = this._authStatus();

    // Verificamos que haya un usuario logueado y que sea el mismo que se editó
    if (!currentStatus || !currentStatus.user || currentStatus.user.id !== updatedUser.id) {
      return;
    }

    // Actualizamos el estado global
    this._authStatus.set({
      ...currentStatus,
      user: updatedUser
    });

    console.log('Estado de usuario actualizado globalmente');
  }
}
