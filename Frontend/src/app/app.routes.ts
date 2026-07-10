import { Routes } from '@angular/router';

import { Inicio } from './pages/inicio/inicio';
import { Clientes } from './pages/clientes/clientes';
import { Especialistas } from './pages/especialistas/especialistas';
import { Servicios } from './pages/servicios/servicios';
import { Reservas } from './pages/reservas/reservas';

export const routes: Routes = [
  {
    path: '',
    component: Inicio,
    title: 'Inicio | Salón de Belleza'
  },
  {
    path: 'clientes',
    component: Clientes,
    title: 'Clientes | Salón de Belleza'
  },
  {
    path: 'especialistas',
    component: Especialistas,
    title: 'Especialistas | Salón de Belleza'
  },
  {
    path: 'servicios',
    component: Servicios,
    title: 'Servicios | Salón de Belleza'
  },
  {
    path: 'reservas',
    component: Reservas,
    title: 'Reservas | Salón de Belleza'
  },
  {
    path: '**',
    redirectTo: ''
  }
];