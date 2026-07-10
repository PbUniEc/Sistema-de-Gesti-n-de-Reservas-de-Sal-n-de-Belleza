import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Servicio } from '../models/servicio';
import { API_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class ServiciosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/Servicios`;

  obtenerTodos(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.url);
  }

  obtenerPorId(id: number): Observable<Servicio> {
    return this.http.get<Servicio>(`${this.url}/${id}`);
  }

  crear(servicio: Omit<Servicio, 'servicioId'>): Observable<Servicio> {
    return this.http.post<Servicio>(this.url, servicio);
  }

  actualizar(id: number, servicio: Servicio): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, servicio);
  }

  eliminar(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}