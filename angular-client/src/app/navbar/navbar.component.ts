import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../_services/auth.service';
import { NoteService } from '../_services/note.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  unreadCount = 0;

  constructor(public authService: AuthService, private router: Router, private noteService: NoteService) {}

  ngOnInit() {
    if (this.authService.loggedIn()) {
      this.loadUnread();
    }
  }

  loadUnread() {
    this.noteService.getUnreadCount().subscribe(res => {
      if (res.success) this.unreadCount = res.count;
    });
  }

  onLogoutClick() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
