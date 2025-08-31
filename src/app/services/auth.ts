import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  api = environment.apiUrl;
  private _storage: Storage | null = null;

  constructor(private http: HttpClient, private storage: Storage) {
    this.init();
  }

  async init() {
    const s = await this.storage.create();
    this._storage = s;
  }

  async setTokens(tokenResp: any) {    
    await this._storage?.set('access_token', tokenResp.accessToken);
    await this._storage?.set('refresh_token', tokenResp.accessToken);
    const expiry = Date.now() + (tokenResp.expiresIn * 1000);
    await this._storage?.set('access_token_expires_at', expiry);
  }

  async clearTokens() {
    await this._storage?.remove('access_token');
    await this._storage?.remove('refresh_token');
    await this._storage?.remove('access_token_expires_at');
  }

  login(email: string, password: string) {
    return this.http.post(`${this.api}/login`, { email, password });
  }

  signup(name: string, email: string, password: string, password_confirmation: string) {
    return this.http.post(`${this.api}/register`, {
      name,
      email,
      password,
      password_confirmation
    });
  }

  async refreshToken() {
    const refresh_token = await this._storage?.get('refresh_token');
    if (!refresh_token) throw new Error('No refresh token');
    // Call refresh endpoint (server wraps /oauth/token)
    const resp = await firstValueFrom(this.http.post(`${this.api}/refresh`, { refresh_token }));
    await this.setTokens(resp);
    return resp;
  }

  async logout() {
    const access = await this._storage?.get('access_token');
    await firstValueFrom(this.http.post(`${this.api}/logout`, {}, {
      headers: new HttpHeaders({ Authorization: `Bearer ${access}` })
    }));
    await this.clearTokens();
  }

  async getAccessToken() { return await this._storage?.get('access_token'); }
}
