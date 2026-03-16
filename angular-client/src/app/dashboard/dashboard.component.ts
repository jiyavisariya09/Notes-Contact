import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NoteService } from '../_services/note.service';
import { ContactService } from '../_services/contact.service';
import { AuthService } from '../_services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  unreadCount = 0;
  inboxCount = 0;
  sentCount = 0;
  contactCount = 0;
  recentNotes: any[] = [];
  userName = '';

  constructor(
    private noteService: NoteService,
    private contactService: ContactService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.userName = user.name || user.username || '';

    this.noteService.getUnreadCount().subscribe(res => { if (res.success) this.unreadCount = res.count; });
    this.noteService.getInbox().subscribe(res => {
      if (res.success) {
        this.inboxCount = res.notes.length;
        this.recentNotes = res.notes.slice(0, 5);
      }
    });
    this.noteService.getSent().subscribe(res => { if (res.success) this.sentCount = res.notes.length; });
    this.contactService.getContacts().subscribe(res => { if (res.success) this.contactCount = res.contacts.length; });
  }
}
