import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Barang, Produk } from '../barang';
import { AnimationController } from '@ionic/angular';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage {

  @ViewChild('aboutContent', { read: ElementRef })
  private pageContent!: ElementRef<HTMLElement>;

  searchTerm: string = '';
  selectedCategory: string = '';
  sortPrice: string = '';
  defaultImage: string = 'https://static.thenounproject.com/png/default-image-icon-4595376-512.png';

  products: Produk[] = [];  
  loading = false;
  errorMsg = '';

  constructor(
    private barangService: Barang,
    private router: Router,
    private animationCtrl: AnimationController
  ) { }

  
  ionViewWillEnter() {
    this.loadProducts();
  }

  ionViewDidEnter() {
    this.animatePageSlide();
  }

  loadProducts() {
    this.loading = true;
    this.errorMsg = '';
    this.barangService.getProduk().subscribe({
      next: (list) => {
        this.products = list;
        this.loading = false;
      },
      error: (err) => {
        console.error('Gagal memuat produk', err);
        this.errorMsg = 'Gagal memuat produk. Pastikan server API (json-server) sedang berjalan.';
        this.loading = false;
      },
    });
  }

  animatePageSlide() {
    this.animationCtrl
      .create()
      .addElement(this.pageContent.nativeElement)
      .duration(500)
      .iterations(1)
      .fromTo('transform', 'translateX(80px)', 'translateX(0px)')
      .fromTo('opacity', '0', '1')
      .play();
  }

  goToDetail(product: Produk) {
    this.router.navigate(['/produkdetail', product.id]);
  }

  onImageError(event: any): void {
    event.target.src = this.defaultImage;
  }

  get filteredProducts() {
    let result = [...this.products];

    if (this.searchTerm && this.searchTerm.trim() !== '') {
      result = result.filter(p =>
        p.name.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    if (this.selectedCategory && this.selectedCategory !== '') {
      if (this.selectedCategory === 'tersedia') {
        result = result.filter(p => p.stock > 0);
      } else if (this.selectedCategory === 'habis') {
        result = result.filter(p => p.stock <= 0);
      }
    }

    if (this.sortPrice === 'low-high') {
      result.sort((a, b) => a.price - b.price);
    } else if (this.sortPrice === 'high-low') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }
}