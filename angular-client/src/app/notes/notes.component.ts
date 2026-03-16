import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NoteService } from '../_services/note.service';
import { ContactService } from '../_services/contact.service';
import { FlashMessageService } from '../_services/flash-message.service';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notes.component.html',
  styleUrls: ['./notes.component.css']
})
export class NotesComponent implements OnInit {
  activeTab: 'send' | 'sent' = 'send';
  contacts: any[] = [];
  sentNotes: any[] = [];
  viewNote: any = null;
  total = 0;
  page = 1;
  pages = 1;

  recipientId = '';
  title = '';
  body = '';
  sending = false;

  filterFrom = '';
  filterTo = '';
  sortField: 'date' | 'name' | 'email' = 'date';
  sortDir: 'asc' | 'desc' = 'desc';

  constructor(
    private noteService: NoteService,
    private contactService: ContactService,
    private flash: FlashMessageService
  ) {}

  ngOnInit() {
    this.contactService.getContacts().subscribe(res => { if (res.success) this.contacts = res.contacts; });
    this.loadSent();
  }

  loadSent() {
    this.noteService.getSent({
      from: this.filterFrom,
      to: this.filterTo,
      sortField: this.sortField,
      sortDir: this.sortDir,
      page: this.page
    }).subscribe(res => {
      if (res.success) {
        this.sentNotes = res.notes;
        this.total = res.total;
        this.pages = res.pages;
      }
    });
  }

  applyFilter() { this.page = 1; this.loadSent(); }

  clearFilter() {
    this.filterFrom = '';
    this.filterTo = '';
    this.sortField = 'date';
    this.sortDir = 'desc';
    this.page = 1;
    this.loadSent();
  }

  toggleSort(field: 'date' | 'name' | 'email') {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = field === 'date' ? 'desc' : 'asc';
    }
    this.page = 1;
    this.loadSent();
  }

  goToPage(p: number) {
    if (p < 1 || p > this.pages) return;
    this.page = p;
    this.loadSent();
  }

  get bodyLength() { return this.body.length; }
  get hasFilter() { return this.filterFrom || this.filterTo; }

  sendNote() {
    if (!this.recipientId || !this.title.trim() || !this.body.trim()) {
      this.flash.show('Please fill in all fields.', { cssClass: 'alert-danger', timeout: 2500 });
      return;
    }
    this.sending = true;
    this.noteService.sendNote(this.recipientId, this.title, this.body).subscribe(res => {
      this.sending = false;
      if (res.success) {
        this.flash.show('Note sent.', { cssClass: 'alert-success', timeout: 2500 });
        this.recipientId = '';
        this.title = '';
        this.body = '';
        this.loadSent();
        this.activeTab = 'sent';
      } else {
        this.flash.show(res.msg, { cssClass: 'alert-danger', timeout: 2500 });
      }
    });
  }

  openNote(note: any) { this.viewNote = note; }
  closeNote() { this.viewNote = null; }

  deleteNote(id: string) {
    if (!confirm('Delete this note?')) return;
    this.noteService.deleteNote(id).subscribe(res => {
      if (res.success) {
        this.sentNotes = this.sentNotes.filter(n => n._id !== id);
        if (this.viewNote && this.viewNote._id === id) this.viewNote = null;
      }
    });
  }
}
