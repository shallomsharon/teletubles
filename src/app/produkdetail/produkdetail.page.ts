import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Barang, Produk } from '../barang';
import { TransaksiService } from '../transaksi';

@Component({
  selector: 'app-produkdetail',
  templateUrl: './produkdetail.page.html',
  styleUrls: ['./produkdetail.page.scss'],
  standalone: false,
})
export class ProdukdetailPage {

  defaultImage: string = 'https://static.thenounproject.com/png/default-image-icon-4595376-512.png';
  id: number = 0;
  product?: Produk;
  loading = false;
  errorMsg = '';

  constructor(
    private barangService: Barang,
    private transaksiService: TransaksiService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }


  ionViewWillEnter() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.product = undefined;
    this.errorMsg = '';

    if (!this.id) {
      this.errorMsg = 'ID produk tidak valid.';
      this.loading = false;
      return;
    }

    this.loadProduct();
  }
  deleteproduk(id: any) {
    this.barangService.deleteProduk(id).subscribe((response: any) => {
      if (response.result === 'success') {
        alert("success")
        this.router.navigate(['/produk'])
      }
      else {
        alert(response.message)
      }
    });
  }


  loadProduct() {
    this.loading = true;

    forkJoin({
      produk: this.barangService.getProdukById(this.id),
      transaksi: this.transaksiService.getRiwayat(),
    }).subscribe({
      next: ({ produk, transaksi }) => {
        if (!produk) {
          this.errorMsg = 'Produk tidak ditemukan.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        const list = Array.isArray(produk) ? produk : [produk];
        const hasil = this.barangService.hitungTerjual(list, transaksi);
        this.product = hasil[0] ?? list[0];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Gagal memuat detail produk', err);
        this.loading = false;
        if (err?.status === 404) {
          this.router.navigate(['/produk']);
        } else {
          this.errorMsg = 'Gagal memuat detail produk. Pastikan server API sedang berjalan.';
        }
        this.cdr.detectChanges();
      },
    });
  }

  onImageError(event: any): void {
    event.target.src = this.defaultImage;
  }
}