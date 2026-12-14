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

    async addItem(item: Produk): Promise<void> {
        const existingItem = await this.produk.where('id').equals(item.id!).first();
        if (existingItem) {
            await this.produk.update(item.id!, {
                name: item.name,
                price: item.price,
                stock: item.stock,
                hargaBeli: item.hargaBeli,
                image: item.image,
                description: item.description,
            });
        } else {
            await this.produk.add(item);
        }
    }

    async removeItem(itemId: number): Promise<void> {
        await this.produk.delete(itemId);
    }

    async getAllItems(): Promise<any[]> {
        return this.produk.toArray();
    }

    async saveAll(list: Produk[]): Promise<void> {
        const lama = await this.getAllItems();
        for (const p of lama) {
            await this.removeItem(p.id);
        }
        for (const p of list) {
            await this.addItem(p);
        }
    }
}
