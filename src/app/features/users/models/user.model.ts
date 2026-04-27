import { RoleModel } from "../../roles/models/roles.model"; // O la ruta donde tengas Role

export interface UserModel {
  id: number;
  name: string;
  lastName: string;
  docType: string;
  docNumber: string;
  email: string;
  isActive: boolean;
  roles: RoleModel[]; // El servidor nos devuelve los objetos completos de los Roles
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * DTO para Creación de Usuario
 * Incluye el password y maneja solo IDs para los roles
 */
export interface CreateUserDto {
  name: string;
  lastName: string;
  docType: string;
  docNumber: string;
  email: string;
  password: string;
  isActive: boolean;
  roleIds: number[]; // Solo enviamos los IDs al NestJS
}

/**
 * DTO para Actualización de Usuario
 * Hacemos que todos los campos sean opcionales (Partial)
 * y el password es opcional para no resetearlo por error
 */
export interface UpdateUserDto extends Partial<Omit<CreateUserDto, 'password'>> {
  password?: string; 
}