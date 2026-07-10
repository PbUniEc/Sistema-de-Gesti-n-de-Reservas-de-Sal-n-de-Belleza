export interface Reserva {
  reservaId: number;
  clienteId: number;
  especialistaId: number;
  servicioId: number;
  fecha: string;
}

export interface ReservaDetalle {
  reservaId: number;
  clienteId: number;
  cliente: string;
  especialistaId: number;
  especialista: string;
  area: string;
  servicioId: number;
  servicio: string;
  categoria: string;
  precio: number;
  duracion: number;
  fecha: string;
}