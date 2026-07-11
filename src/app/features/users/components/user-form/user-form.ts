import { CommonModule } from '@angular/common';
import { Component, Inject, inject, Input, Optional } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { RolesService } from '../../../roles/services/roles-service';
import { UserModel } from '../../models/user.model';

@Component({
  selector: 'app-user-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    MatSlideToggleModule
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm {

  // @Input() userData?: UserModel;

  // @Input() isProfileMode: boolean = false;

  private _isProfileMode = false;

  @Input() set isProfileMode(value: boolean) {
    this._isProfileMode = value;
    // Si la data ya llegó, volvemos a ejecutar la lógica de bloqueo
    if (this.userForm && this.isEditMode) {
      this.applyProfileRestrictions();
    }
  }

  get isProfileMode(): boolean {
    return this._isProfileMode;
  }

  @Input() set userData(value: UserModel | undefined) {
    if (value) {
      this.fillForm(value);
    }
  }
  userForm: FormGroup;
  isEditMode: boolean = false;


  // Inyectamos el servicio de roles para llenar el select del formulario
  private rolesService = inject(RolesService);
  public allRoles = this.rolesService.roles; // Asumiendo que usas Signals o un observable similar

  constructor(
    private fb: FormBuilder,
    // private dialogRef: MatDialogRef<UserForm>,
    @Optional() private dialogRef: MatDialogRef<UserForm>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data: UserModel
    // @Inject(MAT_DIALOG_DATA) public data: UserModel // Aquí vendría tu UserModel
  ) {
    this.userForm = this.fb.group({
      name: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      docType: ['CC', [Validators.required]],
      docNumber: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      // Password solo es requerido si no estamos editando
      password: ['', this.data ? [] : [Validators.required]],
      isActive: [true],
      roleIds: [[], [Validators.required]]
    });
  }

  ngOnInit(): void {
    if (this.data) {
      // if (this.data) {
      this.fillForm(this.data);
      // }
      // this.isEditMode = true;

      // // Si el backend te envía objetos de roles, extraemos solo los IDs para el form
      // const formData = {
      //   ...this.data,
      //   roleIds: this.data.roles ? this.data.roles.map((r: any) => r.id) : [] 
      // };

      // this.userForm.patchValue(formData);
    }
  }

  // Función para mostrar el nombre del rol seleccionado en el trigger del select
  getRoleName(id: number): string {
    const role = this.allRoles().find((r: any) => r.id === id);
    return role ? role.name : '';
  }

  onSave() {
    if (this.userForm.valid) {
      // Devolvemos el valor del formulario al componente que abrió el diálogo
      // console.log(this.userForm.value);
      this.dialogRef.close(this.userForm.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  private fillForm(user: UserModel): void {
    this.isEditMode = true;
    // Ajustamos validadores: en edición el password no suele ser obligatorio
    this.userForm.get('password')?.setValidators([]);
    this.userForm.get('password')?.updateValueAndValidity();

    const formData = {
      ...user,
      roleIds: user.roles ? user.roles.map((r: any) => r.id) : []
    };

    this.userForm.patchValue(formData);

    this.applyProfileRestrictions();

    // console.log('esta entrando', this.isProfileMode);
    // if (this.isProfileMode) {


    //   this.userForm.get('roleIds')?.disable();
    //   this.userForm.get('roleIds')?.updateValueAndValidity();
    //   // Opcional: también podrías deshabilitar 'isActive' para que no se auto-desactive
    //   this.userForm.get('isActive')?.disable();
    // } else {
    //   this.userForm.get('roleIds')?.enable();
    //   this.userForm.get('isActive')?.enable();
    // }
  }

  private applyProfileRestrictions(): void {
    if (this.isProfileMode) {
      console.log('Aplicando restricciones de perfil...');
      this.userForm.get('roleIds')?.disable();
      this.userForm.get('isActive')?.disable();
    } else {
      this.userForm.get('roleIds')?.enable();
      this.userForm.get('isActive')?.enable();
    }
  }
}
