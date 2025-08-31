import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {

  email = 'test@example.com';
  password = 'Admin@123';

  constructor(private auth: AuthService, private router: Router) {}
  async ngOnInit(): Promise<void> {
    const token = await this.auth.getAccessToken();
    if (token) this.router.navigate(['/home']);
  }

  login() {
    this.auth.login(this.email, this.password)
    .subscribe({
      next: async (res: any) => {        
        if (res?.token) {
          await this.auth.setTokens(res.token); 
          setTimeout(() => {
            this.router.navigate(['/home']);  
          }, 2000);         
        } else {
          alert('Invalid login response');
        }
      },
        error: (err:any) => {
        console.error('Login failed:', err);
        alert('Login failed. Please check your email and password.');
      }
    });
  }
}
