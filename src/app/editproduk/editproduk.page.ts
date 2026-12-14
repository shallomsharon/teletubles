import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Barang } from '../barang';

@Component({
  selector: 'app-editproduk',
  templateUrl: './editproduk.page.html',
  styleUrls: ['./editproduk.page.scss'],
  standalone: false,
})

export class EditprodukPage implements OnInit {
  id: number = 0;
  editForm!: FormGroup;
  saving = false;

  constructor(private route: ActivatedRoute, private barangService: Barang,
    private router: Router, private fb: FormBuilder) { }

  ngOnInit() {
    this.editForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      hargaBeli: [0, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(1)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      image: ['']
    });
  }

  ionViewWillEnter() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProductData();
  }

  private loadProductData() {
    this.barangService.getProdukById(this.id).subscribe({
      next: (currentProduct) => {
        this.editForm.patchValue({
          name: currentProduct.name,
          description: currentProduct.description || '',
          hargaBeli: currentProduct.hargaBeli,
          price: currentProduct.price,
          stock: currentProduct.stock,
          image: currentProduct.image
        });
      },
      error: (err) => {
        console.error('Gagal memuat produk', err);
        this.router.navigate(['/produk']);
      },
    });
  }

  saveProduct() {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const formValue = this.editForm.value;
    this.saving = true;

    const name = (formValue.name || '').trim();
    const price = Number(formValue.price);
    const stock = Number(formValue.stock);
    const hargaBeli = Number(formValue.hargaBeli);
    const imageUrl = (formValue.image || '').trim();
    const description = formValue.description || '';

    this.barangService
      .updateProduk(this.id, name, price, stock, hargaBeli, imageUrl, description)
      .subscribe({
        next: () => {
          this.saving = false;
          this.router.navigate(['/produkdetail', this.id]);
        },
        error: (err) => {
          console.error('Gagal menyimpan produk', err);
          this.saving = false;
          alert('Gagal menyimpan perubahan. Pastikan server API sedang berjalan.');
        },
      });
  }
}