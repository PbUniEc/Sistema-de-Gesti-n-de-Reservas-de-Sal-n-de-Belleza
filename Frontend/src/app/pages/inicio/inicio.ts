import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ClientesService } from '../../services/clientes';
import { EspecialistasService } from '../../services/especialistas';
import { ServiciosService } from '../../services/servicios';
import { ReservasService } from '../../services/reservas';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class Inicio implements OnInit {
  private readonly clientesService =
    inject(ClientesService);

  private readonly especialistasService =
    inject(EspecialistasService);

  private readonly serviciosService =
    inject(ServiciosService);

  private readonly reservasService =
    inject(ReservasService);

  private readonly changeDetector =
    inject(ChangeDetectorRef);

  totalClientes = 0;
  totalEspecialistas = 0;
  totalServicios = 0;
  totalReservas = 0;

  proximasReservas = 0;
  valorReservas = 0;

  cargando = false;
  error = '';

  ngOnInit(): void {
    this.cargarResumen();
  }

  cargarResumen(): void {
    this.cargando = true;
    this.error = '';
    this.changeDetector.detectChanges();

    forkJoin({
      clientes: this.clientesService.obtenerTodos(),
      especialistas:
        this.especialistasService.obtenerTodos(),
      servicios: this.serviciosService.obtenerTodos(),
      reservas: this.reservasService.obtenerTodos()
    }).subscribe({
      next: ({
        clientes,
        especialistas,
        servicios,
        reservas
      }) => {
        this.totalClientes = clientes.length;
        this.totalEspecialistas = especialistas.length;
        this.totalServicios = servicios.length;
        this.totalReservas = reservas.length;

        const ahora = new Date();

        this.proximasReservas = reservas.filter(
          (reserva) => {
            const fechaReserva = new Date(
              reserva.fecha
            );

            return (
              !isNaN(fechaReserva.getTime()) &&
              fechaReserva >= ahora
            );
          }
        ).length;

        this.valorReservas = reservas.reduce(
          (total, reserva) =>
            total + Number(reserva.precio ?? 0),
          0
        );

        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error) => {
        console.error(
          'Error al cargar el resumen:',
          error
        );

        this.cargando = false;

        this.error =
          'No se pudo cargar el resumen. Verifica que el backend esté ejecutándose.';

        this.changeDetector.detectChanges();
      }
    });
  }
}