import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(private auth: AuthService, private router: Router) {}

  // canActivate(){
  //   // const token = await this.auth.getAccessToken();
  //   // if (token) {
  //   //   return true; // User is authenticated
  //   // } else {
  //   //   this.router.navigate(['/login']); // Redirect to login
  //   //   return false;
  //   // }

  //   next: ActivatedRouteSnapshot,
  //   state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
  //   let url: string = state.url;
  //   console.log(url)
  //   return this.checkUserLogin(next, url);
  // }
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    let url: string = state.url;
    return this.checkUserLogin(url);
  }
  private async checkUserLogin(url: string): Promise<boolean | UrlTree> {
    const token = await this.auth.getAccessToken();
    if (!token) {
      // Not logged in, redirect to login
      return this.router.createUrlTree(['/login']);
    }
    // Logged in, allow navigation
    return true;
  }
}
