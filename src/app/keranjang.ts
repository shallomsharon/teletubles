import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, tap } from 'rxjs';
import { Barang, Produk } from './barang';
import { TransaksiService, Transaksi, TransaksiItem } from './transaksi';

export interface CartItem {
  selectedProduct: Produk | null;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class KeranjangService {
  availableProducts: Produk[] = [];
  cartItems: CartItem[] = [];

  constructor(
    private barangService: Barang,
    private transaksiService: TransaksiService,
  ) {
    this.muatKeranjang();
  }

  /** Ambil produk terbaru dari server, lalu sisakan yang stoknya > 0. */
  refreshAvailableProducts() {
    this.barangService.getProduk().subscribe({
      next: (list) => {
        this.availableProducts = list.filter((p) => p.stock > 0);

        // Produk di keranjang adalah objek LAMA dari request sebelumnya.
        // Sambungkan lagi ke objek baru (berdasarkan id) supaya <ion-select>
        // tetap mengenali pilihannya dan stoknya ikut terbarui.
        for (const item of this.cartItems) {
          if (item.selectedProduct) {
            const terbaru = this.availableProducts.find((p) => p.id === item.selectedProduct!.id);
            item.selectedProduct = terbaru ?? null;
            if (!terbaru) item.quantity = 0;
          }
        }
      },
      error: (err) => {
        console.error('Gagal memuat produk', err);
        alert('Gagal memuat daftar produk. Pastikan server API menyala.');
      },
    });
  }

  tambahProduk() {
    this.cartItems.push({ selectedProduct: null, quantity: 0 });
    this.simpanKeranjang();
  }

  increaseQty(item: CartItem) {
    if (item.selectedProduct) {
      if (item.quantity < item.selectedProduct.stock) {
        item.quantity++;
        this.simpanKeranjang();
      }
    }
  }

  decreaseQty(item: CartItem) {
    if (item.quantity > 0) {
      item.quantity--;
      this.simpanKeranjang()
    }
  }

  onProductChange(item: CartItem) {
    if (item.quantity < 1 || (item.selectedProduct && item.quantity > item.selectedProduct.stock)) {
      item.quantity = 1;
    }
    this.simpanKeranjang();
  }


  konfirmasiTransaksi(): Observable<boolean> {
    const validItems = this.cartItems.filter(
      (item) => item.selectedProduct != null && item.quantity > 0,
    );

    if (validItems.length === 0) {
      alert('Silakan pilih produk dan tentukan jumlahnya terlebih dahulu.');
      return of(false);
    }

    let totalAmount = 0;
    const transaksiItems: TransaksiItem[] = [];

    const qtyPerProduk = new Map<number, { produk: Produk; qty: number }>();

    for (const item of validItems) {
      const product = item.selectedProduct!;
      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      transaksiItems.push({
        barang: { name: product.name, price: product.price },
        jumlah: item.quantity,
        subtotal: subtotal,
      });

      const sebelumnya = qtyPerProduk.get(product.id!);
      qtyPerProduk.set(product.id!, {
        produk: product,
        qty: (sebelumnya?.qty ?? 0) + item.quantity,
      });
    }

    for (const { produk, qty } of qtyPerProduk.values()) {
      if (qty > produk.stock) {
        alert(`Stok ${produk.name} tidak cukup (sisa ${produk.stock}, diminta ${qty}).`);
        return of(false);
      }
    }

    const now = new Date();
    const dateString =
      now.getFullYear().toString() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0');
    const randomNum = Math.floor(100 + Math.random() * 900);


    const newTransaksi: Transaksi = {
      transaksiCode: `TRX-${dateString}-${randomNum}`,
      transaksiDate: now.toISOString(),
      transaksiItems: transaksiItems,
      totalAmount: totalAmount,
    };


    const requests: Observable<unknown>[] = [
      this.transaksiService.tambahTransaksi(newTransaksi),
      ...[...qtyPerProduk.values()].map(({ produk, qty }) => {
        const sisaStok = Number(produk.stock) - qty;
        return this.barangService.updateProduk(
          Number(produk.id),
          produk.name,
          Number(produk.price),
          sisaStok,
          Number(produk.hargaBeli ?? 0),
          produk.image ?? '',
          produk.description ?? '',
        );
      }),
    ];

    return forkJoin(requests).pipe(
      tap(() => {

        this.cartItems = [];
        this.tambahProduk();
        localStorage.removeItem('keranjag');
      }),
      map(() => true),
    );
  }

  private simpanKeranjang() {
    localStorage.setItem('keranjang', JSON.stringify(this.cartItems));
  }

  private muatKeranjang() {
    const storedValue = localStorage.getItem('keranjang');
    this.cartItems = storedValue ? JSON.parse(storedValue) : [];
  }
}