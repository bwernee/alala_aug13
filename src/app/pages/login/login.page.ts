import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage {
  email: string = '';
  password: string = '';

  constructor(private router: Router) {}

  async login() {
    if (this.email && this.password) {
      // Store user session
      localStorage.setItem('userLoggedIn', 'true');
      localStorage.setItem('userEmail', this.email);
      this.router.navigate(['/home']);
    } else {
      alert('Please enter email and password');
    }
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }
}
