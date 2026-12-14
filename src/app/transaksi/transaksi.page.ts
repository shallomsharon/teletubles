import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Transaksi, TransaksiService } from '../transaksi';
import { Barang, Produk } from '../barang';
import { AnimationController } from '@ionic/angular';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage {
  @ViewChild('aboutContent', { read: ElementRef })
  private pageContent!: ElementRef<HTMLElement>;

  @ViewChild('cartButton', { read: ElementRef })
  private cartButton!: ElementRef<HTMLElement>;

  defaultImage: string =
    'https://static.thenounproject.com/png/default-image-icon-4595376-512.png';
  searchTerm: string = '';

  transaksiList: Transaksi[] = [];   
  products: Produk[] = [];         
  loading = false;
  errorMsg = '';

  constructor(
    private transaksiService: TransaksiService,
    private barangService: Barang,
    private animationCtrl: AnimationController,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  
  ionViewWillEnter() {
    this.loadData();
  }

  ionViewDidEnter() {
    this.animatePageSlide();
  }

  loadData() {
    this.loading = true;
    this.errorMsg = '';

    forkJoin({
      transaksi: this.transaksiService.getRiwayat(),
      produk: this.barangService.getProduk(),
    }).subscribe({
      next: ({ transaksi, produk }) => {
        this.transaksiList = transaksi;
        this.products = produk;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Gagal memuat transaksi', err);
        this.errorMsg = 'Gagal memuat transaksi. Pastikan server API (json-server) sedang berjalan.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  animatePageSlide() {
    if (!this.pageContent?.nativeElement) return;

    this.animationCtrl
      .create()
      .addElement(this.pageContent.nativeElement)
      .duration(500)
      .iterations(1)
      .fill('forwards')
      .fromTo('transform', 'translateX(80px)', 'translateX(0px)')
      .fromTo('opacity', '0', '1')
      .play();
  }

  async goToBeli(): Promise<void> {
    try {
      if (this.cartButton?.nativeElement) {
        await this.animationCtrl
          .create()
          .addElement(this.cartButton.nativeElement)
          .duration(450)
          .iterations(1)
          .keyframes([
            { offset: 0, transform: 'scale(1)' },
            { offset: 0.6, transform: 'scale(1.45)' },
            { offset: 1, transform: 'scale(1.15)' },
          ])
          .play();
      }
    } catch (e) {
      console.error('Animasi keranjang error:', e);
    }

    await this.router.navigate(['/beli']);
  }

  get filteredTransaksi(): Transaksi[] {
    const semua = [...this.transaksiList];

    if (!this.searchTerm.trim()) {
      return semua;
    }

    const term = this.searchTerm.toLowerCase();
    return semua.filter(
      (t) =>
        t.transaksiCode.toLowerCase().includes(term) ||
        new Date(t.transaksiDate)
          .toLocaleDateString()
          .toLowerCase()
          .includes(term),
    );
  }

  getImage(productName: string): string {
    const foundProduct = this.products.find((p) => p.name === productName);

    if (foundProduct && foundProduct.image && foundProduct.image.trim() !== '') {
      return foundProduct.image;
    }
    return this.defaultImage;
  }

  onImageError(event: any): void {
    event.target.src = this.defaultImage;
  }
}