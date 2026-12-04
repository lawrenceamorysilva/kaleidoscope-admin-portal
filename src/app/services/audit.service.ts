
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuditService {

  private readonly apiUrl = `${environment.apiUrl}/admin/neto-audit`;

  constructor(private http: HttpClient) {}

  // Dashboard summary
  getSummary(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/summary`);
  }

  // Latest sync runs
  getSyncRuns(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/sync-runs`);
  }

  // Product audit history
  getProductAudits(
    sku: string,
    perPage: number = 20,
    page: number = 1
  ): Observable<any> {

    const params = new HttpParams()
      .set('per_page', perPage)
      .set('page', page);

    return this.http.get<any>(
      `${this.apiUrl}/products/${encodeURIComponent(sku)}/audits`,
      { params }
    );
  }

  // Audit records for a selected sync run
  getRunAudits(
    runId: number,
    perPage: number = 20,
    page: number = 1
  ): Observable<any> {

    const params = new HttpParams()
      .set('per_page', perPage)
      .set('page', page);

    return this.http.get<any>(
      `${this.apiUrl}/sync-runs/${runId}/audits`,
      { params }
    );
  }
}
