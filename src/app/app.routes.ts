import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegistrarComponent } from './components/registrar/registrar';
import { OperacionesComponent } from './components/operaciones/operaciones';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registrar', component: RegistrarComponent, canActivate: [authGuard] },
  { path: 'operaciones', component: OperacionesComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
