import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface FlashMessage {
  text: string;
  cssClass: string;
}

@Injectable({ providedIn: 'root' })
export class FlashMessageService {
  private messageSubject = new Subject<FlashMessage | null>();
  message$ = this.messageSubject.asObservable();

  show(text: string, options: { cssClass: string; timeout?: number }) {
    this.messageSubject.next({ text, cssClass: options.cssClass });
    setTimeout(() => this.messageSubject.next(null), options.timeout || 3000);
  }
}
