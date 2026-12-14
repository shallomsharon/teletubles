import { ChangeDetectorRef, Component } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { Account, Simobile } from './simobile';

const STORAGE_USER_KEY = 'simobile_current_user';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(private simobile: Simobile, private cdr: ChangeDetectorRef) {
    const darkMode = localStorage.getItem('darkMode') ?? '';
    document.body.classList.toggle('dark', darkMode === 'true');
    defineCustomElements(window);
    this.restoreSession();
  }

  currentUser: Account | null = null;
  username: string = '';
  password: string = '';
  loading: boolean = false;
  errorMsg: string = '';

  private restoreSession() {
    try {
      const savedUser = localStorage.getItem(STORAGE_USER_KEY);
      if (savedUser) {
        this.currentUser = JSON.parse(savedUser) as Account;
      }
    } catch (e) {
      console.error('Gagal membaca sesi user:', e);
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  }

  login() {
    if (!this.username.trim() || !this.password.trim()) {
      this.errorMsg = 'Username dan password wajib diisi.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    this.simobile.getAccounts().subscribe({
      next: (accounts) => {
        this.loading = false;
        const found = accounts.find(
          (acc) => acc.username === this.username.trim() && acc.password === this.password
        );

        if (found) {
          this.currentUser = found;
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(found));
          this.username = '';
          this.password = '';
        } else {
          this.errorMsg = 'Username atau password salah.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Gagal mengambil data accounts:', err);
        this.loading = false;
        this.errorMsg = 'Gagal menghubungi server API.';
        this.cdr.detectChanges();
      },
    });
  }

  logout() {
    this.currentUser = null;
    this.username = '';
    this.password = '';
    this.errorMsg = '';
    this.cdr.detectChanges();
  }
}
