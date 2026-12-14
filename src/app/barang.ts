import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Transaksi } from './transaksi';

export interface Produk {
  id?: number;
  name: string;
  price: number;
  stock: number;
  hargaBeli: number;
  image: string;
  description: string;
  
  terjual?: number;
  terjualHariIni?: number;
}

@Injectable({
  providedIn: 'root',
})
export class Barang {
  private readonly url = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) { }

  
  getProduk(): Observable<Produk[]> {
    return this.http.get<Produk[]>(this.url);
  }

  
  getProdukById(id: number): Observable<Produk> {
    return this.http.get<Produk>(`${this.url}/${id}`);
  }

  
  addProduk(produk: Omit<Produk, 'id'>): Observable<Produk> {
    return this.http.post<Produk>(this.url, produk);
  }

 
  updateProduk(id: number, perubahan: Partial<Produk>): Observable<Produk> {
    return this.http.patch<Produk>(`${this.url}/${id}`, perubahan);
  }

 
  hitungTerjual(products: Produk[], listTransaksi: Transaksi[]): Produk[] {
    const today = new Date().toDateString();
    const hasil: Produk[] = products.map(p => ({ ...p, terjual: 0, terjualHariIni: 0 }));

    for (const trx of listTransaksi) {
      const isToday = new Date(trx.transaksiDate).toDateString() === today;
      for (const item of trx.transaksiItems ?? []) {
        const produk = hasil.find(p => p.name === item.barang?.name);
        if (!produk) continue;
        const qty = Number(item.jumlah) || 0;
        produk.terjual = (produk.terjual ?? 0) + qty;
        if (isToday) {
          produk.terjualHariIni = (produk.terjualHariIni ?? 0) + qty;
        }
      }
    }
    return hasil;
  }

  
  getProdukTerlaris(products: Produk[], limit: number = 1): Produk[] {
    return [...products]
      .filter(p => (p.terjualHariIni ?? 0) > 0)
      .sort((a, b) => (b.terjualHariIni ?? 0) - (a.terjualHariIni ?? 0))
      .slice(0, limit);
  }

  uploadImage(p_name: string, p_base64: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name.toString());
    body.set('base64', p_base64.toString());
    const urlEncodedData = body.toString();
    return this.http.post("https://ubaya.fun/hybrid/160424025/upload_image.php", urlEncodedData, { headers});
  }
}