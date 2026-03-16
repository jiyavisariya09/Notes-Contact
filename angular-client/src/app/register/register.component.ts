import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { User } from '../_classes/user';
import { UserService } from '../_services/user.service';
import { AuthService } from '../_services/auth.service';
import { FlashMessageService } from '../_services/flash-message.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  step: 'details' | 'verify' = 'details';
  model = new User('', '', '', '');
  verifyToken = '';
  loading = false;
  msg = '';
  msgClass = '';

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
    private flash: FlashMessageService
  ) {}

  ngOnInit() {}

  onRegisterSubmit() {
    this.loading = true;
    this.msg = '';
    this.userService.registerUser(this.model).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.step = 'verify';
        } else {
          this.msg = res.msg;
          this.msgClass = 'alert-danger';
        }
      },
      error: err => {
        this.loading = false;
        this.msg = err?.error?.msg || 'Registration failed. Please try again.';
        this.msgClass = 'alert-danger';
      }
    });
  }

  onVerifySubmit() {
    this.loading = true;
    this.msg = '';
    this.userService.verifyEmail(this.model.username, this.verifyToken).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.authService.storeUserData(res.token, res.user);
          this.router.navigate(['/dashboard']);
        } else {
          this.msg = res.msg;
          this.msgClass = 'alert-danger';
        }
      },
      error: err => {
        this.loading = false;
        this.msg = err?.error?.msg || 'Verification failed. Please try again.';
        this.msgClass = 'alert-danger';
      }
    });
  }
}
