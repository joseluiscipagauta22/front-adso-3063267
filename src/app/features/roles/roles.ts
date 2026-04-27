import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CustomTable, TableColumn } from '../../shared/components/custom-table/custom-table';
import { RolesService } from './services/roles-service';
import { FormComponent } from './components/form-component/form-component';
import { CreateRoleDto, RoleModel } from './models/roles.model';
import { HttpErrorResponse } from '@angular/common/http';
import { ModuleModel } from '../modules/models/module.model';
import { Auth } from '../../core/services/auth';

@Component({
  selector: 'app-roles',
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    CustomTable
  ],
  templateUrl: './roles.html',
  styleUrl: './roles.scss',
})
export class Roles {
  private rolesService = inject(RolesService);
  private authService = inject(Auth);

  public columns: TableColumn[] = [
    { label: 'ID', key: 'id' },
    { label: 'Nombre', key: 'name' },
    { label: 'Descripción', key: 'description' },
    { label: 'Módulos', key: 'modulesList' } // Esta key es la que crearemos abajo
  ];

  public rolesForTable = computed(() => {
    return this.rolesService.roles().map(role => ({
      ...role,
      // Creamos una propiedad extra solo para visualización
      modulesList: role.modules.map(m => m.name).join(', ') || 'Sin módulos'
    }));    
  });

  constructor(private dialog: MatDialog){}

  openDialog() {
    const dialogRef = this.dialog.open(FormComponent, { width: '550px' });

    dialogRef.afterClosed().subscribe(result => {
      // Si el usuario no canceló (result existe)
      if (result) {
        const roleDto: CreateRoleDto = {
          name: result.name,
          description: result.description,
          // Extraemos solo los IDs del array de objetos que viene del formulario
          moduleIds: result.modules.map((m: ModuleModel) => m.id) 
        };
        // AQUÍ es donde llamas al servicio
        this.rolesService.createRole(roleDto).subscribe({
          next: (response: RoleModel) => {
            console.log('¡Guardado con éxito!', response);
            // Al usar Signals en el servicio, tu lista se actualizará sola
          },
          error: (err: HttpErrorResponse) => {
            console.error('Error al guardar', err);
            // Aquí podrías mostrar una alerta de error
          }
        });
      }
    });
  }

  handleEdit(role: RoleModel) {
    const dialogRef = this.dialog.open(FormComponent, {
      width: '550px',
      data: role // <-- Pasamos el objeto completo al diálogo
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && role.id) {
        const roleDto: CreateRoleDto = {
          name: result.name,
          description: result.description,
          // Extraemos solo los IDs del array de objetos que viene del formulario
          moduleIds: result.modules.map((m: ModuleModel) => m.id) 
        };
        
        // Llamamos a un método de actualización en tu servicio
        this.rolesService.updateRole(role.id, roleDto).subscribe({
          next: (response) => {
            console.log('Actualizado con éxito', response);
            this.authService.updateLocalUserRole(response);
          },
          error: (err) => console.error('Error al actualizar', err)
        });
      }
    });
  }

  handleDelete(role: RoleModel) {
    const confirmacion = confirm(`¿Estás seguro de eliminar a ${role.name}?`);
    if (confirmacion && role.id !== undefined) {
      // Aquí llamarías a tu servicio de NestJS
      this.rolesService.deleteRole(role.id).subscribe();
      console.log('Eliminado id:', role.id);
    }
  }
}
