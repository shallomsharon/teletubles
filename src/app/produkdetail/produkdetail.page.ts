import { Component } from '@angular/core';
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
  ) { }

  
  ionViewWillEnter() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProduct();
  }

  loadProduct() {
    this.loading = true;
    this.errorMsg = '';

   
    forkJoin({
      produk: this.barangService.getProdukById(this.id),
      transaksi: this.transaksiService.getRiwayat(),
    }).subscribe({
      next: ({ produk, transaksi }) => {
        this.product = this.barangService.hitungTerjual([produk], transaksi)[0];
        this.loading = false;
      },
      error: (err) => {
        console.error('Gagal memuat detail produk', err);
        this.loading = false;
        if (err.status === 404) {
          this.router.navigate(['/produk']);   
        } else {
          this.errorMsg = 'Gagal memuat detail produk. Pastikan server API sedang berjalan.';
        }
      },
    });
  }

  onImageError(event: any): void {
    event.target.src = this.defaultImage;
  }
}