import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { Especialista } from '../../models/especialista';
import { EspecialistasService } from '../../services/especialistas';

@Component({
  selector: 'app-especialistas',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './especialistas.html',
  styleUrl: './especialistas.css'
})
export class Especialistas implements OnInit {
  private readonly especialistasService =
    inject(EspecialistasService);

  private readonly changeDetector =
    inject(ChangeDetectorRef);

  especialistas: Especialista[] = [];
  especialistasFiltrados: Especialista[] = [];

  especialistaFormulario: Especialista =
    this.crearEspecialistaVacio();

  busqueda = '';
  editando = false;
  cargando = false;
  guardando = false;

  mensaje = '';
  tipoMensaje: 'exito' | 'error' | '' = '';

  ngOnInit(): void {
    this.cargarEspecialistas();
  }

  cargarEspecialistas(): void {
    this.cargando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    this.especialistasService.obtenerTodos().subscribe({
      next: (especialistas) => {
        this.especialistas = especialistas;
        this.filtrarEspecialistas();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudieron cargar los especialistas.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  guardarEspecialista(formulario: NgForm): void {
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();

      this.mostrarError(
        'Completa correctamente los campos obligatorios.'
      );

      this.changeDetector.detectChanges();
      return;
    }

    this.guardando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    if (this.editando) {
      this.actualizarEspecialista(formulario);
    } else {
      this.crearEspecialista(formulario);
    }
  }

  private crearEspecialista(formulario: NgForm): void {
    const nuevoEspecialista: Omit<
      Especialista,
      'especialistaId'
    > = {
      nombre: this.especialistaFormulario.nombre.trim(),
      area: this.especialistaFormulario.area.trim(),
      telefono:
        this.especialistaFormulario.telefono.trim(),
      horario: this.especialistaFormulario.horario.trim()
    };

    this.especialistasService
      .crear(nuevoEspecialista)
      .subscribe({
        next: () => {
          this.guardando = false;

          this.mostrarExito(
            'Especialista registrado correctamente.'
          );

          this.cancelarEdicion(formulario, false);
          this.cargarEspecialistasSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;

          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo registrar el especialista.'
            )
          );

          this.changeDetector.detectChanges();
        }
      });
  }

  private actualizarEspecialista(
    formulario: NgForm
  ): void {
    const especialistaActualizado: Especialista = {
      especialistaId:
        this.especialistaFormulario.especialistaId,
      nombre: this.especialistaFormulario.nombre.trim(),
      area: this.especialistaFormulario.area.trim(),
      telefono:
        this.especialistaFormulario.telefono.trim(),
      horario:
        this.especialistaFormulario.horario.trim()
    };

    this.especialistasService
      .actualizar(
        especialistaActualizado.especialistaId,
        especialistaActualizado
      )
      .subscribe({
        next: () => {
          this.guardando = false;

          this.mostrarExito(
            'Especialista actualizado correctamente.'
          );

          this.cancelarEdicion(formulario, false);
          this.cargarEspecialistasSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;

          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo actualizar el especialista.'
            )
          );

          this.changeDetector.detectChanges();
        }
      });
  }

  seleccionarEspecialista(
    especialista: Especialista
  ): void {
    this.especialistaFormulario = {
      especialistaId: especialista.especialistaId,
      nombre: especialista.nombre,
      area: especialista.area,
      telefono: especialista.telefono,
      horario: especialista.horario
    };

    this.editando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  eliminarEspecialista(
    especialista: Especialista
  ): void {
    const confirmar = window.confirm(
      `¿Deseas eliminar al especialista "${especialista.nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    this.limpiarMensaje();

    this.especialistasService
      .eliminar(especialista.especialistaId)
      .subscribe({
        next: () => {
          this.mostrarExito(
            'Especialista eliminado correctamente.'
          );

          if (
            this.especialistaFormulario.especialistaId ===
            especialista.especialistaId
          ) {
            this.especialistaFormulario =
              this.crearEspecialistaVacio();

            this.editando = false;
          }

          this.cargarEspecialistasSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo eliminar el especialista.'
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
    this.especialistaFormulario =
      this.crearEspecialistaVacio();

    this.editando = false;
    this.guardando = false;

    if (formulario) {
      formulario.resetForm(
        this.crearEspecialistaVacio()
      );
    }

    if (limpiarMensaje) {
      this.limpiarMensaje();
    }

    this.changeDetector.detectChanges();
  }

  filtrarEspecialistas(): void {
    const texto = this.busqueda.trim().toLowerCase();

    if (!texto) {
      this.especialistasFiltrados = [
        ...this.especialistas
      ];

      return;
    }

    this.especialistasFiltrados =
      this.especialistas.filter(
        (especialista) =>
          especialista.nombre
            .toLowerCase()
            .includes(texto) ||
          especialista.area
            .toLowerCase()
            .includes(texto) ||
          especialista.telefono
            .toLowerCase()
            .includes(texto) ||
          especialista.horario
            .toLowerCase()
            .includes(texto)
      );
  }

  private cargarEspecialistasSinBorrarMensaje(): void {
    this.cargando = true;
    this.changeDetector.detectChanges();

    this.especialistasService.obtenerTodos().subscribe({
      next: (especialistas) => {
        this.especialistas = especialistas;
        this.filtrarEspecialistas();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo actualizar la lista de especialistas.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private crearEspecialistaVacio(): Especialista {
    return {
      especialistaId: 0,
      nombre: '',
      area: '',
      telefono: '',
      horario: ''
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