import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService } from '../_services/contact.service';
import { UserService } from '../_services/user.service';
import { FlashMessageService } from '../_services/flash-message.service';

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.css']
})
export class ContactsComponent implements OnInit {
  contacts: any[] = [];
  total = 0;
  page = 1;
  pages = 1;

  publicUsers: any[] = [];

  searchQuery = '';
  searchResults: any[] = [];
  searchTimeout: any;
  editingId: string | null = null;
  editNickname = '';
  addNickname = '';

  constructor(
    private contactService: ContactService,
    private userService: UserService,
    private flash: FlashMessageService
  ) {}

  ngOnInit() {
    this.loadContacts();
    this.loadPublicUsers();
  }

  loadContacts() {
    this.contactService.getContacts(this.page).subscribe(res => {
      if (res.success) {
        this.contacts = res.contacts;
        this.total = res.total;
        this.pages = res.pages;
      }
    });
  }

  loadPublicUsers() {
    this.userService.getPublicProfiles().subscribe(res => {
      if (res.success) this.publicUsers = res.users;
    });
  }

  goToPage(p: number) {
    if (p < 1 || p > this.pages) return;
    this.page = p;
    this.loadContacts();
  }

  onSearchInput() {
    clearTimeout(this.searchTimeout);
    if (!this.searchQuery.trim()) { this.searchResults = []; return; }
    this.searchTimeout = setTimeout(() => {
      this.contactService.searchUsers(this.searchQuery).subscribe(res => {
        if (res.success) this.searchResults = res.users;
      });
    }, 300);
  }

  addContact(user: any, nickname: string = '') {
    this.contactService.addContact(user._id, nickname).subscribe(res => {
      if (res.success) {
        this.page = 1;
        this.loadContacts();
        this.searchQuery = '';
        this.searchResults = [];
        this.addNickname = '';
        this.flash.show('Contact added.', { cssClass: 'alert-success', timeout: 2500 });
      } else {
        this.flash.show(res.msg, { cssClass: 'alert-danger', timeout: 2500 });
      }
    });
  }

  startEdit(contact: any) {
    this.editingId = contact._id;
    this.editNickname = contact.nickname;
  }

  saveEdit(contact: any) {
    this.contactService.updateContact(contact._id, this.editNickname).subscribe(res => {
      if (res.success) {
        contact.nickname = res.contact.nickname;
        this.editingId = null;
        this.flash.show('Contact updated.', { cssClass: 'alert-success', timeout: 2500 });
      }
    });
  }

  cancelEdit() { this.editingId = null; }

  deleteContact(id: string) {
    if (!confirm('Remove this contact?')) return;
    this.contactService.deleteContact(id).subscribe(res => {
      if (res.success) {
        this.page = 1;
        this.loadContacts();
        this.flash.show('Contact removed.', { cssClass: 'alert-success', timeout: 2500 });
      }
    });
  }

  isAlreadyContact(userId: string): boolean {
    return this.contacts.some(c => c.contactUser?._id === userId);
  }
}
