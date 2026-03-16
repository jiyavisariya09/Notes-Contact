import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { FlashMessageService } from '../_services/flash-message.service';
import { LoginData } from '../_classes/login-data';
import { AuthService } from '../_services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginData = new LoginData('', '');

  constructor(
    private authService: AuthService,
    private router: Router,
    private flashMessageService: FlashMessageService
  ) {}

  ngOnInit() {}

  onLoginSubmit() {
    this.authService.authenticateUser(this.loginData).subscribe(res => {
      if (res.succes) {
        this.authService.storeUserData(res.token, res.user);
        this.flashMessageService.show('You are now logged in.', { cssClass: 'alert-success', timeout: 2500 });
        this.router.navigate(['dashboard']);
      } else {
        this.flashMessageService.show(res.msg, { cssClass: 'alert-danger', timeout: 2500 });
      }
    });
  }
}
