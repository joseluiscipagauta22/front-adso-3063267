import { Component, inject } from '@angular/core';
import { Auth } from '../../core/services/auth';
import { UserForm } from '../users/components/user-form/user-form';

@Component({
  selector: 'app-profile',
  imports: [UserForm],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  public authService = inject(Auth)

  public currentUser = this.authService.currentUser; 

}
