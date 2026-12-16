import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import type { Produk } from './barang';

export interface ProdukPending {
    localId?: number;
    name: string;
    price: number;
    stock: number;
    hargaBeli: number;
    description: string;
    image: string;
    base64: string;
}

@Injectable({ providedIn: 'root' }) 
export class Dexieservice extends Dexie {
    produk: Dexie.Table<Produk, number>;
    pending: Dexie.Table<ProdukPending, number>;

    constructor() {
        super('SimobileDB');
        this.version(1).stores({ produk: 'id, name' });
        this.version(2).stores({
            produk: 'id, name',
            pending: '++localId',
        });
        this.produk = this.table('produk');
        this.pending = this.table('pending');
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

    async addPending(item: ProdukPending): Promise<void> {
        await this.pending.add(item);
    }

    async removePending(localId: number): Promise<void> {
        await this.pending.delete(localId);
    }

    async getAllPending(): Promise<ProdukPending[]> {
        return this.pending.toArray();
    }
}
