import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NoteService } from '../_services/note.service';
import { FlashMessageService } from '../_services/flash-message.service';

@Component({
  selector: 'app-inbox',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inbox.component.html',
  styleUrls: ['./inbox.component.css']
})
export class InboxComponent implements OnInit {
  notes: any[] = [];
  viewNote: any = null;
  total = 0;
  page = 1;
  pages = 1;

  filterFrom = '';
  filterTo = '';
  sortField: 'date' | 'name' | 'email' = 'date';
  sortDir: 'asc' | 'desc' = 'desc';

  constructor(private noteService: NoteService, private flash: FlashMessageService) {}

  ngOnInit() { this.load(); }

  load() {
    this.noteService.getInbox({
      from: this.filterFrom,
      to: this.filterTo,
      sortField: this.sortField,
      sortDir: this.sortDir,
      page: this.page
    }).subscribe(res => {
      if (res.success) {
        this.notes = res.notes;
        this.total = res.total;
        this.pages = res.pages;
      }
    });
  }

  applyFilter() { this.page = 1; this.load(); }

  clearFilter() {
    this.filterFrom = '';
    this.filterTo = '';
    this.sortField = 'date';
    this.sortDir = 'desc';
    this.page = 1;
    this.load();
  }

  goToPage(p: number) {
    if (p < 1 || p > this.pages) return;
    this.page = p;
    this.load();
  }

  toggleSort(field: 'date' | 'name' | 'email') {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = field === 'date' ? 'desc' : 'asc';
    }
    this.page = 1;
    this.load();
  }

  openNote(note: any) {
    this.viewNote = note;
    if (!note.read) {
      this.noteService.markRead(note._id).subscribe(() => { note.read = true; });
    }
  }

  closeNote() { this.viewNote = null; }

  deleteNote(id: string) {
    if (!confirm('Delete this note?')) return;
    this.noteService.deleteNote(id).subscribe(res => {
      if (res.success) {
        this.notes = this.notes.filter(n => n._id !== id);
        if (this.viewNote && this.viewNote._id === id) this.viewNote = null;
        this.flash.show('Note deleted.', { cssClass: 'alert-success', timeout: 2500 });
      }
    });
  }

  get unreadCount() { return this.notes.filter(n => !n.read).length; }
  get hasFilter() { return this.filterFrom || this.filterTo; }
}
