import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './core/components/admin-layout/admin-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { moduleGuard } from './core/guards/module.guard';

export const routes: Routes = [
    {
        path: 'auth',
        loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
    },
    {
        path: '',
        component: AdminLayoutComponent, // El cascarón de Material
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard)
            },
            {
                path: 'users',
                canActivate: [moduleGuard],
                data: { module: 'users' },
                loadComponent: () => import('./features/users/users').then(m => m.Users)
            },
            {
                path: 'roles',
                canActivate: [moduleGuard],
                data: { module: 'roles' },
                loadComponent: () => import('./features/roles/roles').then(m => m.Roles)
            },
            {
                path: 'modules',
                canActivate: [moduleGuard],
                data: { module: 'modules' },
                loadComponent: () => import('./features/modules/modules').then(m => m.Modules)
            },
            {
                path: 'profile',
                // canActivate: [moduleGuard],
                // data: { module: 'modules' },
                loadComponent: () => import('./features/profile/profile').then(m => m.Profile)
            },
            {
                path: 'not-found',
                loadComponent: () => import('./features/page-not-found/page-not-found').then(m => m.PageNotFound)
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    {
        path: '**',
        redirectTo: 'not-found'
    }
    // {
    //     path: '',
    //     redirectTo: 'auth',
    //     pathMatch: 'full'
    // }
];
