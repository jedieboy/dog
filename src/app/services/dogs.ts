import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Dogs {
  api = environment.apiUrl;

  constructor(private http: HttpClient) {}
  
  getListOfDogs() {
    return this.http.get(`${this.api}/dogs`);
  }

  getDogImage(breed: string) {
    return this.http.get(`${this.api}/dogs/${breed}/image`);
  }

  likeDog(breed: string) {    
    console.log(breed)
    return this.http.post(`${this.api}/dogs/${breed}/like`, { breed });
  }
  unlikeDog(breed: string) {    
    console.log(breed)
    return this.http.post(`${this.api}/dogs/${breed}/unlike`, { breed });
  }

  likedDogs() {    
    return this.http.get<string[]>(`${this.api}/dogs/liked`);
  }
}
