import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { Episode } from '../models/episode.model';

const BASE = 'https://rickandmortyapi.com/api/episode';

@Injectable({ providedIn: 'root' })
export class EpisodeService {
  private http = inject(HttpClient);

  getAll(page: number): Observable<ApiResponse<Episode>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<ApiResponse<Episode>>(BASE, { params });
  }

  getById(id: number): Observable<Episode> {
    return this.http.get<Episode>(`${BASE}/${id}`);
  }

  getMany(ids: number[]): Observable<Episode[]> {
    return this.http.get<Episode[]>(`${BASE}/${ids.join(',')}`);
  }
}
