import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Reserva,
  ReservaDetalle
} from '../models/reserva';

import { API_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class ReservasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/Reservas`;

  obtenerTodos(): Observable<ReservaDetalle[]> {
    return this.http.get<ReservaDetalle[]>(this.url);
  }

  obtenerPorId(id: number): Observable<ReservaDetalle> {
    return this.http.get<ReservaDetalle>(`${this.url}/${id}`);
  }

  crear(reserva: Omit<Reserva, 'reservaId'>): Observable<unknown> {
    return this.http.post(this.url, reserva);
  }

  actualizar(id: number, reserva: Reserva): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, reserva);
  }

  eliminar(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}