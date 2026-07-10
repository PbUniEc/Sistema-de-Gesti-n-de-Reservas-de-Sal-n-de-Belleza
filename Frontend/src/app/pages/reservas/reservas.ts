import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { Cliente } from '../../models/cliente';
import { Especialista } from '../../models/especialista';
import { Servicio } from '../../models/servicio';

import {
  Reserva,
  ReservaDetalle
} from '../../models/reserva';

import { ClientesService } from '../../services/clientes';
import { EspecialistasService } from '../../services/especialistas';
import { ServiciosService } from '../../services/servicios';
import { ReservasService } from '../../services/reservas';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css'
})
export class Reservas implements OnInit {
  private readonly reservasService =
    inject(ReservasService);

  private readonly clientesService =
    inject(ClientesService);

  private readonly especialistasService =
    inject(EspecialistasService);

  private readonly serviciosService =
    inject(ServiciosService);

  private readonly changeDetector =
    inject(ChangeDetectorRef);

  reservas: ReservaDetalle[] = [];
  reservasFiltradas: ReservaDetalle[] = [];

  clientes: Cliente[] = [];
  especialistas: Especialista[] = [];
  servicios: Servicio[] = [];

  reservaFormulario: Reserva =
    this.crearReservaVacia();

  busqueda = '';
  editando = false;
  cargando = false;
  guardando = false;
  cargandoCatalogos = false;

  mensaje = '';
  tipoMensaje: 'exito' | 'error' | '' = '';

  ngOnInit(): void {
    this.cargarCatalogos();
    this.cargarReservas();
  }

  cargarCatalogos(): void {
    this.cargandoCatalogos = true;
    this.changeDetector.detectChanges();

    forkJoin({
      clientes: this.clientesService.obtenerTodos(),
      especialistas:
        this.especialistasService.obtenerTodos(),
      servicios: this.serviciosService.obtenerTodos()
    }).subscribe({
      next: ({
        clientes,
        especialistas,
        servicios
      }) => {
        this.clientes = clientes;
        this.especialistas = especialistas;
        this.servicios = servicios;
        this.cargandoCatalogos = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargandoCatalogos = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudieron cargar los datos necesarios para crear reservas.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  cargarReservas(): void {
    this.cargando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    this.reservasService.obtenerTodos().subscribe({
      next: (reservas) => {
        this.reservas = reservas;
        this.filtrarReservas();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudieron cargar las reservas.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  guardarReserva(formulario: NgForm): void {
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();

      this.mostrarError(
        'Completa correctamente todos los campos obligatorios.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    if (
      Number(this.reservaFormulario.clienteId) <= 0 ||
      Number(
        this.reservaFormulario.especialistaId
      ) <= 0 ||
      Number(this.reservaFormulario.servicioId) <= 0
    ) {
      this.mostrarError(
        'Selecciona un cliente, especialista y servicio.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    if (!this.reservaFormulario.fecha) {
      this.mostrarError(
        'Selecciona la fecha y hora de la reserva.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    this.guardando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    if (this.editando) {
      this.actualizarReserva(formulario);
    } else {
      this.crearReserva(formulario);
    }
  }

  private crearReserva(formulario: NgForm): void {
    const nuevaReserva: Omit<Reserva, 'reservaId'> = {
      clienteId: Number(
        this.reservaFormulario.clienteId
      ),
      especialistaId: Number(
        this.reservaFormulario.especialistaId
      ),
      servicioId: Number(
        this.reservaFormulario.servicioId
      ),
      fecha: this.reservaFormulario.fecha
    };

    this.reservasService.crear(nuevaReserva).subscribe({
      next: () => {
        this.guardando = false;

        this.mostrarExito(
          'Reserva registrada correctamente.'
        );

        this.cancelarEdicion(formulario, false);
        this.cargarReservasSinBorrarMensaje();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo registrar la reserva.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private actualizarReserva(formulario: NgForm): void {
    const reservaActualizada: Reserva = {
      reservaId: this.reservaFormulario.reservaId,
      clienteId: Number(
        this.reservaFormulario.clienteId
      ),
      especialistaId: Number(
        this.reservaFormulario.especialistaId
      ),
      servicioId: Number(
        this.reservaFormulario.servicioId
      ),
      fecha: this.reservaFormulario.fecha
    };

    this.reservasService
      .actualizar(
        reservaActualizada.reservaId,
        reservaActualizada
      )
      .subscribe({
        next: () => {
          this.guardando = false;

          this.mostrarExito(
            'Reserva actualizada correctamente.'
          );

          this.cancelarEdicion(formulario, false);
          this.cargarReservasSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;

          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo actualizar la reserva.'
            )
          );

          this.changeDetector.detectChanges();
        }
      });
  }

  seleccionarReserva(reserva: ReservaDetalle): void {
    this.reservaFormulario = {
      reservaId: reserva.reservaId,
      clienteId: reserva.clienteId,
      especialistaId: reserva.especialistaId,
      servicioId: reserva.servicioId,
      fecha: this.convertirFechaParaInput(
        reserva.fecha
      )
    };

    this.editando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  eliminarReserva(reserva: ReservaDetalle): void {
    const confirmar = window.confirm(
      `¿Deseas eliminar la reserva de "${reserva.cliente}"?`
    );

    if (!confirmar) {
      return;
    }

    this.limpiarMensaje();

    this.reservasService
      .eliminar(reserva.reservaId)
      .subscribe({
        next: () => {
          this.mostrarExito(
            'Reserva eliminada correctamente.'
          );

          if (
            this.reservaFormulario.reservaId ===
            reserva.reservaId
          ) {
            this.reservaFormulario =
              this.crearReservaVacia();

            this.editando = false;
          }

          this.cargarReservasSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo eliminar la reserva.'
            )
          );

          this.changeDetector.detectChanges();
        }
      });
  }

  cancelarEdicion(
    formulario?: NgForm,
    limpiarMensaje = true
  ): void {
    this.reservaFormulario =
      this.crearReservaVacia();

    this.editando = false;
    this.guardando = false;

    if (formulario) {
      formulario.resetForm(this.crearReservaVacia());
    }

    if (limpiarMensaje) {
      this.limpiarMensaje();
    }

    this.changeDetector.detectChanges();
  }

  filtrarReservas(): void {
    const texto = this.busqueda.trim().toLowerCase();

    if (!texto) {
      this.reservasFiltradas = [...this.reservas];
      return;
    }

    this.reservasFiltradas = this.reservas.filter(
      (reserva) =>
        reserva.cliente.toLowerCase().includes(texto) ||
        reserva.especialista
          .toLowerCase()
          .includes(texto) ||
        reserva.area.toLowerCase().includes(texto) ||
        reserva.servicio
          .toLowerCase()
          .includes(texto) ||
        reserva.categoria
          .toLowerCase()
          .includes(texto) ||
        this.formatearFecha(reserva.fecha)
          .toLowerCase()
          .includes(texto)
    );
  }

  formatearFecha(fecha: string): string {
    if (!fecha) {
      return '';
    }

    const fechaObjeto = new Date(fecha);

    if (isNaN(fechaObjeto.getTime())) {
      return fecha;
    }

    return fechaObjeto.toLocaleString('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  obtenerServicioSeleccionado():
    | Servicio
    | undefined {
    return this.servicios.find(
      (servicio) =>
        servicio.servicioId ===
        Number(this.reservaFormulario.servicioId)
    );
  }

  private cargarReservasSinBorrarMensaje(): void {
    this.cargando = true;
    this.changeDetector.detectChanges();

    this.reservasService.obtenerTodos().subscribe({
      next: (reservas) => {
        this.reservas = reservas;
        this.filtrarReservas();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo actualizar la lista de reservas.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private crearReservaVacia(): Reserva {
    return {
      reservaId: 0,
      clienteId: 0,
      especialistaId: 0,
      servicioId: 0,
      fecha: ''
    };
  }

  private convertirFechaParaInput(
    fecha: string
  ): string {
    if (!fecha) {
      return '';
    }

    const fechaObjeto = new Date(fecha);

    if (isNaN(fechaObjeto.getTime())) {
      return fecha.slice(0, 16);
    }

    const diferenciaZona =
      fechaObjeto.getTimezoneOffset() * 60000;

    return new Date(
      fechaObjeto.getTime() - diferenciaZona
    )
      .toISOString()
      .slice(0, 16);
  }

  private mostrarExito(mensaje: string): void {
    this.mensaje = mensaje;
    this.tipoMensaje = 'exito';
  }

  private mostrarError(mensaje: string): void {
    this.mensaje = mensaje;
    this.tipoMensaje = 'error';
  }

  private limpiarMensaje(): void {
    this.mensaje = '';
    this.tipoMensaje = '';
  }

  private obtenerMensajeError(
    error: HttpErrorResponse,
    mensajePredeterminado: string
  ): string {
    if (error.status === 0) {
      return 'No se pudo conectar con el backend. Verifica que la API esté ejecutándose.';
    }

    if (typeof error.error === 'string') {
      return error.error;
    }

    if (error.error?.mensaje) {
      return error.error.mensaje;
    }

    if (error.error?.title) {
      return error.error.title;
    }

    return mensajePredeterminado;
  }
}