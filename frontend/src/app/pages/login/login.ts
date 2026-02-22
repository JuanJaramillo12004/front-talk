import { Component } from '@angular/core';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  username = '';
  password = '';
  error = '';

  constructor(private auth: Auth) {}

  login() {
    this.error = '';

    this.auth.login(this.username, this.password).subscribe({
      next: (res) => {
        this.auth.saveToken(res.access);
        window.location.href = '/chat';
      },
      error: () => {
        this.error = 'Credenciales incorrectas';
      },
    });
  }
}