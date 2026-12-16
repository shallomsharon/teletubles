import { Component, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Barang, Produk } from '../barang';
import { AnimationController } from '@ionic/angular';
import { Dexieservice } from '../dexieservice';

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
  offline = false;
  jumlahPending = 0;

  constructor(
    private barangService: Barang,
    private router: Router,
    private animationCtrl: AnimationController,
    private dex: Dexieservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    window.addEventListener('online', () => this.loadProducts());
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  ionViewDidEnter() {
    this.animatePageSlide();
  }

  async loadFromCache() {
    try {
      const cached = await this.dex.getAllItems();
      const semua = await this.gabungPending(cached);
      if (semua.length > 0) {
        this.products = cached;
        this.offline = true;
      } else {
        this.errorMsg = 'Gagal memuat produk. Pastikan koneksi internet aktif.';
      }

    } catch (error) {
      console.error('Error fetching items:', error);
    }
    this.loading = false;
    this.cdr.detectChanges();
  }

  loadProducts() {
    this.loading = true;
    this.errorMsg = '';
    this.barangService.getProduk().subscribe({
      next: async (data) => {
        const jumlah = await this.barangService.syncPending();
        if (jumlah > 0) {
          alert(jumlah + ' produk offline berhasil disinkronkan.');
          this.loadProducts();
          return;
        }
        this.products = await this.gabungPending(data);
        this.offline = false;
        this.loading = false;
        this.dex.saveAll(data).then(() => {
          console.log('Cached updated');
        })
          .catch(error => {
            console.error('Error saving cache:', error);
          });
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadFromCache();
      }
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

  async gabungPending(list: Produk[]): Promise<Produk[]> {
    const hasil: Produk[] = [];
    const pending = await this.dex.getAllPending();
    this.jumlahPending = pending.length;
    console.log('Produk menunggu sinkronisasi:', pending.length);
    for (const p of pending) {
      hasil.push({
        name: p.name,
        price: p.price,
        stock: p.stock,
        hargaBeli: p.hargaBeli,
        description: p.description,
        image: p.base64 !== '' ? p.base64 : p.image,
        pending: true,
      });
    }
    for (const item of list) {
      hasil.push(item);
    }
    return hasil;
  }
}