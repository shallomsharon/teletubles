import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import type { Produk } from './barang';

@Injectable({ providedIn: 'root' }) 
export class Dexieservice extends Dexie {
    produk: Dexie.Table<Produk, number>;

    constructor() {
        super('SimobileDB');
        this.version(1).stores({ produk: 'id, name' });
        this.produk = this.table('produk');
    }

    async simpanProduk(list: Produk[]): Promise<void> {
        const lama = await this.produk.toArray();
        for (const p of lama) {
            await this.produk.delete(p.id!);
        }
        for (const p of list) {
            await this.produk.add(p);
        }
    }

    async getAllProduk(): Promise<Produk[]> {
        return this.produk.toArray();
    }

    async getProdukById(id: number): Promise<Produk | undefined> {
        return this.produk.get(id);
    }
}
