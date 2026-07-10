import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { Servicio } from '../../models/servicio';
import { ServiciosService } from '../../services/servicios';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './servicios.html',
  styleUrl: './servicios.css'
})
export class Servicios implements OnInit {
  private readonly serviciosService =
    inject(ServiciosService);

  private readonly changeDetector =
    inject(ChangeDetectorRef);

  servicios: Servicio[] = [];
  serviciosFiltrados: Servicio[] = [];

  servicioFormulario: Servicio =
    this.crearServicioVacio();

  busqueda = '';
  editando = false;
  cargando = false;
  guardando = false;

  mensaje = '';
  tipoMensaje: 'exito' | 'error' | '' = '';

  ngOnInit(): void {
    this.cargarServicios();
  }

  cargarServicios(): void {
    this.cargando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    this.serviciosService.obtenerTodos().subscribe({
      next: (servicios) => {
        this.servicios = servicios;
        this.filtrarServicios();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudieron cargar los servicios.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  guardarServicio(formulario: NgForm): void {
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();

      this.mostrarError(
        'Completa correctamente los campos obligatorios.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    if (Number(this.servicioFormulario.precio) <= 0) {
      this.mostrarError(
        'El precio debe ser mayor que cero.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    if (Number(this.servicioFormulario.duracion) <= 0) {
      this.mostrarError(
        'La duración debe ser mayor que cero.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    this.guardando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    if (this.editando) {
      this.actualizarServicio(formulario);
    } else {
      this.crearServicio(formulario);
    }
  }

  private crearServicio(formulario: NgForm): void {
    const nuevoServicio: Omit<Servicio, 'servicioId'> = {
      nombre: this.servicioFormulario.nombre.trim(),
      categoria:
        this.servicioFormulario.categoria.trim(),
      precio: Number(this.servicioFormulario.precio),
      duracion: Number(
        this.servicioFormulario.duracion
      )
    };

    this.serviciosService.crear(nuevoServicio).subscribe({
      next: () => {
        this.guardando = false;

        this.mostrarExito(
          'Servicio registrado correctamente.'
        );

        this.cancelarEdicion(formulario, false);
        this.cargarServiciosSinBorrarMensaje();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo registrar el servicio.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private actualizarServicio(formulario: NgForm): void {
    const servicioActualizado: Servicio = {
      servicioId: this.servicioFormulario.servicioId,
      nombre: this.servicioFormulario.nombre.trim(),
      categoria:
        this.servicioFormulario.categoria.trim(),
      precio: Number(this.servicioFormulario.precio),
      duracion: Number(
        this.servicioFormulario.duracion
      )
    };

    this.serviciosService
      .actualizar(
        servicioActualizado.servicioId,
        servicioActualizado
      )
      .subscribe({
        next: () => {
          this.guardando = false;

          this.mostrarExito(
            'Servicio actualizado correctamente.'
          );

          this.cancelarEdicion(formulario, false);
          this.cargarServiciosSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;

          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo actualizar el servicio.'
            )
          );

          this.changeDetector.detectChanges();
        }
      });
  }

  seleccionarServicio(servicio: Servicio): void {
    this.servicioFormulario = {
      servicioId: servicio.servicioId,
      nombre: servicio.nombre,
      categoria: servicio.categoria,
      precio: servicio.precio,
      duracion: servicio.duracion
    };

    this.editando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  eliminarServicio(servicio: Servicio): void {
    const confirmar = window.confirm(
      `¿Deseas eliminar el servicio "${servicio.nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    this.limpiarMensaje();

    this.serviciosService
      .eliminar(servicio.servicioId)
      .subscribe({
        next: () => {
          this.mostrarExito(
            'Servicio eliminado correctamente.'
          );

          if (
            this.servicioFormulario.servicioId ===
            servicio.servicioId
          ) {
            this.servicioFormulario =
              this.crearServicioVacio();

            this.editando = false;
          }

          this.cargarServiciosSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo eliminar el servicio.'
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
    this.servicioFormulario =
      this.crearServicioVacio();

    this.editando = false;
    this.guardando = false;

    if (formulario) {
      formulario.resetForm(this.crearServicioVacio());
    }

    if (limpiarMensaje) {
      this.limpiarMensaje();
    }

    this.changeDetector.detectChanges();
  }

  filtrarServicios(): void {
    const texto = this.busqueda.trim().toLowerCase();

    if (!texto) {
      this.serviciosFiltrados = [...this.servicios];
      return;
    }

    this.serviciosFiltrados = this.servicios.filter(
      (servicio) =>
        servicio.nombre.toLowerCase().includes(texto) ||
        servicio.categoria
          .toLowerCase()
          .includes(texto) ||
        servicio.precio.toString().includes(texto) ||
        servicio.duracion.toString().includes(texto)
    );
  }

  private cargarServiciosSinBorrarMensaje(): void {
    this.cargando = true;
    this.changeDetector.detectChanges();

    this.serviciosService.obtenerTodos().subscribe({
      next: (servicios) => {
        this.servicios = servicios;
        this.filtrarServicios();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo actualizar la lista de servicios.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private crearServicioVacio(): Servicio {
    return {
      servicioId: 0,
      nombre: '',
      categoria: '',
      precio: 0,
      duracion: 0
    };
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