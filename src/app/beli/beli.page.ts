import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { KeranjangService, CartItem } from '../keranjang';

@Component({
  selector: 'app-beli',
  templateUrl: './beli.page.html',
  styleUrls: ['./beli.page.scss'],
  standalone: false,
})
export class BeliPage implements OnInit {
  saving = false;

  constructor(
    public keranjangService: KeranjangService,
    private navCtrl: NavController,
  ) {}

  ngOnInit() {
    if (this.keranjangService.cartItems.length === 0) {
      this.keranjangService.tambahProduk();
    }
  }

  // Ambil produk (beserta stok) terbaru dari server setiap halaman tampil.
  ionViewWillEnter() {
    this.keranjangService.refreshAvailableProducts();
  }

  get availableProducts() {
    return this.keranjangService.availableProducts;
  }

  get cartItems() {
    return this.keranjangService.cartItems;
  }

  tambahProduk() {
    this.keranjangService.tambahProduk();
  }

  increaseQty(item: CartItem) {
    this.keranjangService.increaseQty(item);
  }

  decreaseQty(item: CartItem) {
    this.keranjangService.decreaseQty(item);
  }

  onProductChange(item: CartItem) {
    this.keranjangService.onProductChange(item);
  }

  konfirmasiTransaksi() {
    if (this.saving) return;   // cegah klik ganda -> transaksi dobel
    this.saving = true;

    this.keranjangService.konfirmasiTransaksi().subscribe({
      next: (isSuccess) => {
        this.saving = false;
        if (isSuccess) {
          this.navCtrl.navigateBack('/transaksi');
        }
      },
      error: (err) => {
        console.error('Gagal menyimpan transaksi', err);
        this.saving = false;
        alert('Transaksi gagal disimpan. Periksa koneksi / server API, lalu coba lagi.');
      },
    });
  }
}