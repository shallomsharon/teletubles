import { ChangeDetectorRef, Component } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { Simobile } from './simobile';
import { Barang } from './barang';

const STORAGE_USER_KEY = 'simobile_current_user';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(private simobile: Simobile, private cdr: ChangeDetectorRef, private barang: Barang) {
    this.username = localStorage.getItem("app_username") ?? ''
    this.fullname = localStorage.getItem("app_fullname") ?? ''
    const darkMode = localStorage.getItem('darkMode') ?? '';
    document.body.classList.toggle('dark', darkMode === 'true');
    defineCustomElements(window);

    window.addEventListener('online', () => {
      console.log('[sync] event online diterima');
      this.barang.syncPending();
    })

    setTimeout(() => {
      this.showSplash = false;
      this.cdr.detectChanges();
    }, 1800); // durasi splash screen (1.8 detik)
  }
  showSplash: boolean = true;
  username = ""
  password = ""
  fullname = ""

  login() {
    this.simobile.login(this.username, this.password).subscribe({
      next: (response: any) => {
        if (response.result === 'success') {
          alert('success');
          this.fullname = response.fullname;
          localStorage.setItem('app_username', this.username);
          localStorage.setItem('app_fullname', this.fullname);
          this.password = '';
          this.cdr.markForCheck();
        } else {
          alert(response.message);
        }
      },
      error: (err) => {
        console.error('Login error:', err);
        alert('Gagal menghubungi server.');
      }
    });
  }

  logout() {
    this.username = '';
    this.fullname = '';
    this.password = '';
    localStorage.removeItem('app_username');
    localStorage.removeItem('app_fullname');
    this.cdr.markForCheck();
  }
}
