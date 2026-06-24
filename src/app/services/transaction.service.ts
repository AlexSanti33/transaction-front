import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly apiUrl = 'http://localhost:8080/transaction';

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  registrarOperacion(operacion: string, importe: number, cliente: string, secreto: string): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post<any>(this.apiUrl, { operacion, importe, cliente, secreto }, { headers });
  }

  getOperations(page: number, size: number, sortField: string, sortDir: string): Observable<any> {
    const headers = this.getHeaders();
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (sortField) {
      params = params.set('sort', `${sortField},${sortDir}`);
    }

    return this.http.get<any>(this.apiUrl, { headers, params });
  }

  cancelTransaction(id: number, referencia: string, estatus: string): Observable<any> {
    const headers = this.getHeaders();
    return this.http.patch<any>(`${this.apiUrl}/${id}/status`, { referencia, estatus }, { headers });
  }
}
