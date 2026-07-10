import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { Cliente } from '../../models/cliente';
import { ClientesService } from '../../services/clientes';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  private readonly clientesService = inject(ClientesService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];

  clienteFormulario: Cliente = this.crearClienteVacio();

  busqueda = '';
  editando = false;
  cargando = false;
  guardando = false;

  mensaje = '';
  tipoMensaje: 'exito' | 'error' | '' = '';

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.cargando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    this.clientesService.obtenerTodos().subscribe({
      next: (clientes) => {
        this.clientes = clientes;
        this.filtrarClientes();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudieron cargar los clientes.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  guardarCliente(formulario: NgForm): void {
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
      this.actualizarCliente(formulario);
    } else {
      this.crearCliente(formulario);
    }
  }

  private crearCliente(formulario: NgForm): void {
    const nuevoCliente: Omit<Cliente, 'clienteId'> = {
      nombre: this.clienteFormulario.nombre.trim(),
      telefono: this.clienteFormulario.telefono.trim(),
      email: this.clienteFormulario.email.trim(),
      direccion:
        this.clienteFormulario.direccion?.trim() || null
    };

    this.clientesService.crear(nuevoCliente).subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarExito('Cliente registrado correctamente.');
        this.cancelarEdicion(formulario, false);
        this.cargarClientesSinBorrarMensaje();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo registrar el cliente.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private actualizarCliente(formulario: NgForm): void {
    const clienteActualizado: Cliente = {
      clienteId: this.clienteFormulario.clienteId,
      nombre: this.clienteFormulario.nombre.trim(),
      telefono: this.clienteFormulario.telefono.trim(),
      email: this.clienteFormulario.email.trim(),
      direccion:
        this.clienteFormulario.direccion?.trim() || null
    };

    this.clientesService
      .actualizar(
        clienteActualizado.clienteId,
        clienteActualizado
      )
      .subscribe({
        next: () => {
          this.guardando = false;
          this.mostrarExito(
            'Cliente actualizado correctamente.'
          );

          this.cancelarEdicion(formulario, false);
          this.cargarClientesSinBorrarMensaje();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;

          this.mostrarError(
            this.obtenerMensajeError(
              error,
              'No se pudo actualizar el cliente.'
            )
          );

          this.changeDetector.detectChanges();
        }
      });
  }

  seleccionarCliente(cliente: Cliente): void {
    this.clienteFormulario = {
      clienteId: cliente.clienteId,
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      email: cliente.email,
      direccion: cliente.direccion
    };

    this.editando = true;
    this.limpiarMensaje();
    this.changeDetector.detectChanges();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  eliminarCliente(cliente: Cliente): void {
    const confirmar = window.confirm(
      `¿Deseas eliminar al cliente "${cliente.nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    this.limpiarMensaje();

    this.clientesService.eliminar(cliente.clienteId).subscribe({
      next: () => {
        this.mostrarExito('Cliente eliminado correctamente.');

        if (
          this.clienteFormulario.clienteId ===
          cliente.clienteId
        ) {
          this.clienteFormulario = this.crearClienteVacio();
          this.editando = false;
        }

        this.cargarClientesSinBorrarMensaje();
      },
      error: (error: HttpErrorResponse) => {
        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo eliminar el cliente.'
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
    this.clienteFormulario = this.crearClienteVacio();
    this.editando = false;
    this.guardando = false;

    if (formulario) {
      formulario.resetForm(this.crearClienteVacio());
    }

    if (limpiarMensaje) {
      this.limpiarMensaje();
    }

    this.changeDetector.detectChanges();
  }

  filtrarClientes(): void {
    const texto = this.busqueda.trim().toLowerCase();

    if (!texto) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }

    this.clientesFiltrados = this.clientes.filter(
      (cliente) =>
        cliente.nombre.toLowerCase().includes(texto) ||
        cliente.telefono.toLowerCase().includes(texto) ||
        cliente.email.toLowerCase().includes(texto) ||
        (cliente.direccion ?? '')
          .toLowerCase()
          .includes(texto)
    );
  }

  private cargarClientesSinBorrarMensaje(): void {
    this.cargando = true;
    this.changeDetector.detectChanges();

    this.clientesService.obtenerTodos().subscribe({
      next: (clientes) => {
        this.clientes = clientes;
        this.filtrarClientes();
        this.cargando = false;
        this.changeDetector.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;

        this.mostrarError(
          this.obtenerMensajeError(
            error,
            'No se pudo actualizar la lista de clientes.'
          )
        );

        this.changeDetector.detectChanges();
      }
    });
  }

  private crearClienteVacio(): Cliente {
    return {
      clienteId: 0,
      nombre: '',
      telefono: '',
      email: '',
      direccion: ''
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