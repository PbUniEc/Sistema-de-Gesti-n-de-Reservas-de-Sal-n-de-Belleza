export interface Cliente {
  clienteId: number;
  nombre: string;
  telefono: string;
  email: string;
  direccion?: string | null;
}