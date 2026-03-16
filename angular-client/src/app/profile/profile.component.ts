import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../_services/user.service';
import { FlashMessageService } from '../_services/flash-message.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user: any;
  editing = false;
  saving = false;

  editName = '';
  editEmail = '';
  editIsPublic = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  pwError = '';

  constructor(private userService: UserService, private flash: FlashMessageService) {}

  ngOnInit() {
    this.userService.getProfile().subscribe(res => { this.user = res.user; });
  }

  startEdit() {
    this.editName = this.user.name || '';
    this.editEmail = this.user.email || '';
    this.editIsPublic = this.user.isPublic || false;
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.pwError = '';
    this.editing = true;
  }

  cancelEdit() { this.editing = false; }

  saveProfile() {
    if (this.newPassword || this.confirmPassword || this.currentPassword) {
      if (this.newPassword !== this.confirmPassword) {
        this.pwError = 'New passwords do not match.';
        return;
      }
      if (this.newPassword.length < 8) {
        this.pwError = 'New password must be at least 8 characters.';
        return;
      }
    }
    this.pwError = '';
    this.saving = true;

    const payload: any = { name: this.editName, email: this.editEmail, isPublic: this.editIsPublic };
    if (this.newPassword) {
      payload.currentPassword = this.currentPassword;
      payload.newPassword = this.newPassword;
    }

    this.userService.updateProfile(payload).subscribe(res => {
      this.saving = false;
      if (res.success) {
        this.user = { ...this.user, name: res.user.name, email: res.user.email, isPublic: res.user.isPublic };
        this.editing = false;
        this.flash.show('Profile updated.', { cssClass: 'alert-success', timeout: 2500 });
      } else {
        this.flash.show(res.msg, { cssClass: 'alert-danger', timeout: 2500 });
      }
    });
  }
}
