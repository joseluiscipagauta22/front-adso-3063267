import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { CreateRoleDto, RoleModel } from '../../roles/models/roles.model';
import { tap } from 'rxjs';
import { CreateUserDto, UserModel } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UsersService {

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/roles';

  private userSignal = signal<UserModel[]>([]);
  public users = this.userSignal.asReadonly();

  constructor() { this.loadUsers(); }

  loadUsers() {
    this.http.get<UserModel[]>(this.apiUrl).subscribe(data => this.userSignal.set(data));
  }

  createUser(user: CreateUserDto) {
    return this.http.post<UserModel>(this.apiUrl, user).pipe(
      tap(newUser => this.userSignal.update(r => [...r, newUser]))
    );
  }

  // updateRole(id: number, updatedRole: Partial<CreateRoleDto>) {
  //   return this.http.patch<RoleModel>(`${this.apiUrl}/${id}`, updatedRole).pipe(
  //     tap((updatedData) => {
  //       // Actualizamos la señal buscando el rol por ID y fusionando los cambios
  //       this.rolesSignal.update(roles =>
  //         roles.map(role => role.id === id ? { ...role, ...updatedData } : role)
  //       );
  //     })
  //   );
  // }

  // deleteRole(id: number) {
  //   return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
  //     tap(() => {
  //       // Filtramos el arreglo para quitar el rol eliminado
  //       this.rolesSignal.update(roles => 
  //         roles.filter(role => role.id !== id)
  //       );
  //     })
  //   );
  // }

}
