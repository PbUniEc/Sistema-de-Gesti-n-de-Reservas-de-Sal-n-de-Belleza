import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Especialista } from '../models/especialista';
import { API_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class EspecialistasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/Especialistas`;

  obtenerTodos(): Observable<Especialista[]> {
    return this.http.get<Especialista[]>(this.url);
  }

  obtenerPorId(id: number): Observable<Especialista> {
    return this.http.get<Especialista>(`${this.url}/${id}`);
  }

  crear(
    especialista: Omit<Especialista, 'especialistaId'>
  ): Observable<Especialista> {
    return this.http.post<Especialista>(this.url, especialista);
  }

  actualizar(
    id: number,
    especialista: Especialista
  ): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, especialista);
  }

  eliminar(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}