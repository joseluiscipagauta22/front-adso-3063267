import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CustomTable, TableColumn } from '../../shared/components/custom-table/custom-table';
// import { UsersService } from './services/users.service'; // Ajusta la ruta
// import { UserFormComponent } from './components/user-form/user-form.component';
import { HttpErrorResponse } from '@angular/common/http';
import { UsersService } from './services/users-service';
import { UserForm } from './components/user-form/user-form';
import { Auth } from '../../core/services/auth';

@Component({
  selector: 'app-users',
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    CustomTable
  ],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users {

  private usersService = inject(UsersService);
  private dialog = inject(MatDialog);
  private authService = inject(Auth);

  // Definición de columnas para el CustomTable
  public columns: TableColumn[] = [
    { label: 'ID', key: 'id' },
    { label: 'Nombre Completo', key: 'fullName' },
    { label: 'Email', key: 'email' },
    { label: 'Documento', key: 'docInfo' },
    { label: 'Roles', key: 'rolesList' },
    { label: 'Estado', key: 'status' }
  ];

  // Transformamos los datos para la visualización en la tabla
  public usersForTable = computed(() => {
    return this.usersService.users().map(user => ({
      ...user,
      fullName: `${user.name} ${user.lastName}`,
      docInfo: `${user.docType}: ${user.docNumber}`,
      status: user.isActive ? 'Activo' : 'Inactivo',
      // Convertimos el array de objetos de roles en un string legible
      rolesList: user.roles?.map((r: any) => r.name).join(', ') || 'Sin roles'
    }));
  });

  openDialog() {
    const dialogRef = this.dialog.open(UserForm, { width: '600px' });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // En este punto, result ya trae la estructura del CreateUserDto (incluyendo roleIds)
        console.log(result);
        this.usersService.createUser(result).subscribe({
          next: (response) => {
            console.log('Usuario creado con éxito', response);
          },
          error: (err: HttpErrorResponse) => {
            console.error('Error al crear usuario', err);
          }
        });
      }
    });
  }

  handleEdit(user: any) {
    const dialogRef = this.dialog.open(UserForm, {
      width: '600px',
      data: user
    });

    dialogRef.afterClosed().subscribe(result => {
      
      console.log('log',user);
      
      if (result && user.id) {
        this.usersService.update(user.id, result).subscribe({
          next: (response) => {
            console.log('Usuario actualizado con éxito', response);
            this.authService.updateCurrentUser(response);
          },
          error: (err) => console.error('Error al actualizar', err)
        });
      }
    });
  }

  handleDelete(user: any) {
    const confirmacion = confirm(`¿Estás seguro de eliminar a ${user.name} ${user.lastName}?`);
    if (confirmacion && user.id !== undefined) {
      this.usersService.delete(user.id).subscribe({
        next: () => console.log('Usuario eliminado'),
        error: (err) => console.error('Error al eliminar', err)
      });
    }
  }

}
