import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../_services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  step: 'request' | 'reset' | 'done' = 'request';
  email = '';
  token = '';
  newPassword = '';
  confirmPassword = '';
  msg = '';
  msgClass = '';
  loading = false;

  constructor(private authService: AuthService) {}

  onRequestReset() {
    this.loading = true;
    this.msg = '';
    this.authService.forgotPassword(this.email).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.step = 'reset';
        } else {
          this.msg = res.msg || 'Something went wrong.';
          this.msgClass = 'alert-danger';
        }
      },
      error: err => {
        this.loading = false;
        this.msg = err?.error?.msg || 'Request failed. Please try again.';
        this.msgClass = 'alert-danger';
      }
    });
  }

  onResetPassword() {
    if (this.newPassword !== this.confirmPassword) {
      this.msg = 'Passwords do not match.';
      this.msgClass = 'alert-danger';
      return;
    }
    this.loading = true;
    this.msg = '';
    this.authService.resetPassword(this.token, this.newPassword).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.step = 'done';
        } else {
          this.msg = res.msg || 'Something went wrong.';
          this.msgClass = 'alert-danger';
        }
      },
      error: err => {
        this.loading = false;
        this.msg = err?.error?.msg || 'Reset failed. Please try again.';
        this.msgClass = 'alert-danger';
      }
    });
  }
}
