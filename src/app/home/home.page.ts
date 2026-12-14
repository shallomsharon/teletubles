import { ChangeDetectorRef, Component } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Barang } from '../barang';
import { TransaksiService } from '../transaksi';
import { AnimationController } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  isDarkMode: boolean = false;

  totalProduk = 0;
  transaksiHariIni = 0;
  produkTerlaris = 'Belum ada';

  loading = false;
  errorMsg = '';

  constructor(
    private barangService: Barang,
    private transaksiService: TransaksiService,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) { }


  ionViewWillEnter() {
    this.loadData();
  }

  ionViewDidEnter() {
    this.animatePageSlide();
  }

  animatePageSlide() {
    const contentElement = document.querySelector('#aboutContent');
    if (!contentElement) return;

    this.animationCtrl
      .create()
      .addElement(contentElement)
      .duration(400)
      .iterations(1)
      .fromTo('transform', 'translateX(50px)', 'translateX(0px)')
      .fromTo('opacity', '0', '1')
      .play();
  }

  loadData() {
    this.loading = true;
    this.errorMsg = '';

    forkJoin({
      produk: this.barangService.getProduk(),
      transaksi: this.transaksiService.getRiwayat(),
    }).subscribe({
      next: ({ produk, transaksi }) => {
        const denganTerjual = this.barangService.hitungTerjual(produk, transaksi);
        const terlaris = this.barangService.getProdukTerlaris(denganTerjual, 1);

        this.totalProduk = produk.length;
        this.transaksiHariIni = this.transaksiService.hitungTransaksiHariIni(transaksi);
        this.produkTerlaris = terlaris.length > 0 ? terlaris[0].name : 'Belum ada';
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Gagal memuat dashboard', err);
        this.errorMsg = 'Gagal memuat data. Pastikan server API (json-server) sedang berjalan.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}