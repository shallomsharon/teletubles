import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../environments/environment';

export interface TransaksiItem {
  barang: {
    name: string;
    price: number;
  };
  jumlah: number;
  subtotal: number;
}

export interface Transaksi {
  id?: number;                
  transaksiCode: string;
  transaksiDate: string;       
  transaksiItems: TransaksiItem[];
  totalAmount: number;
}

@Injectable({
  providedIn: 'root'
})
export class TransaksiService {
  private readonly url = environment.apiUrl;

  constructor(private http: HttpClient) { }

  
  getRiwayat(): Observable<Transaksi[]> {
    return this.http.get<Transaksi[]>(this.url + '/get_riwayat.php').pipe(
      map(list => [...list].sort(
        (a, b) => new Date(b.transaksiDate).getTime() - new Date(a.transaksiDate).getTime()
      ))
    );
  }

  tambahTransaksi(transaksi: Transaksi): Observable<Transaksi> {
    return this.http.post<Transaksi>(this.url + '/new_transaksi.php', transaksi);
  }

  hitungTransaksiHariIni(list: Transaksi[]): number {
    const today = new Date().toDateString();
    return list.filter(t => new Date(t.transaksiDate).toDateString() === today).length;
  }
}