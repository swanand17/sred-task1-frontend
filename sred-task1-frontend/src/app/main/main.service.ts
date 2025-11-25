import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root'
})
export class MainService {

  integration: any = null;
  integrationId = '';


  constructor(private http: HttpClient) {}

  startConnect() {
    window.location.href = `${environment.backendUrl}/auth/github`;
  }

  loadIntegration(integrationId: string | number) {
    return this.http.get(`${environment.backendUrl}/api/integrations/${integrationId}`);
  }

  removeIntegration(integrationId: string) {
    return this.http.delete(`${environment.backendUrl}/api/integrations/${integrationId}`);
  }

  resyncIntegration(id: string) {
    return this.http.post(`${environment.backendUrl}/api/integrations/${id}/resync`, {});
  }

  listCollections() {
    return this.http.get(`${environment.backendUrl}/api/collections`);
  }

  queryCollection(payload: any) {
    return this.http.post(`${environment.backendUrl}/api/collections/query`, payload);
  }
}
