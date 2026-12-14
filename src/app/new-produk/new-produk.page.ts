import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Barang } from '../barang';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-new-produk',
  templateUrl: './new-produk.page.html',
  styleUrls: ['./new-produk.page.scss'],
  standalone: false,
})

export class NewProdukPage implements OnInit {
  addForm!: FormGroup;
  saving = false;

  base64: any;
  imageType: string = 'URL';
  new_url = '';

  arr_price: number[] = [];
  public alertButtons = ['OK'];
  constructor(
    private barang: Barang,
    private router: Router,
    private fb: FormBuilder
  ) { }

  ngOnInit() {
    this.addForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      hargaBeli: [0, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(1)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      image: ['']
    });
  }

  generateNumberOptions(start: number, end: number, step: number): number[] {
    const options: number[] = [];
    for (let i = start; i <= end; i += step) {
      options.push(i);
    }
    return options;
  }

  add() {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }


    const formValue = this.addForm.value;
    this.saving = true;

    const name = formValue.name;
    const price = Number(formValue.price);
    const stock = Number(formValue.stock);
    const hargaBeli = Number(formValue.hargaBeli);
    const description = formValue.description || '';
    if (this.imageType === 'Camera') {
      if (!this.base64) {
        this.saving = false;
        alert('Silakan klik Capture Image terlebih dahulu.');
        return;
      }

      const cameraUrl = `https://ubaya.fun/hybrid/160424025/images/${encodeURIComponent(name)}.png`;
      this.new_url = cameraUrl;
      this.addForm.patchValue({ image: cameraUrl });

      this.barang.uploadImage(name, this.base64).subscribe(
        (response: any) => {
          if (response?.result === 'success') {
            alert('Photo uploaded');
            this.kirimProduk(name, price, stock, hargaBeli, cameraUrl, description);
          } else {
            this.saving = false;
            alert(response?.message || 'Upload foto gagal.');
          }
        },
        (err) => {
          console.error('Gagal upload foto:', err);
          this.saving = false;
          alert('Gagal mengunggah foto ke server.');
        }
      );
    } else {
      const manualUrl = (this.new_url || formValue.image || '').trim();
      this.new_url = manualUrl;
      this.addForm.patchValue({ image: manualUrl });
      this.kirimProduk(name, price, stock, hargaBeli, manualUrl, description);
    }
  }

  private kirimProduk(
    name: string,
    price: number,
    stock: number,
    hargaBeli: number,
    imageUrl: string,
    description: string
  ) {
    this.barang
      .addProduk(name, price, stock, hargaBeli, imageUrl, description)
      .subscribe(
        () => {
          this.saving = false;
          this.router.navigate(['/produk']);
        },
        (err) => {
          console.error('Gagal menambah produk', err);
          this.saving = false;
          alert('Gagal menambah produk. Pastikan server API sedang berjalan.');
        }
      );
  }

  async captureImage() {
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });
      const base64Image = 'data:image/png;base64,' + image.base64String;
      this.base64 = base64Image;
    } catch (error) {
      alert("Kamera tidak dapat diakses. Izinkan akses kamera di pengaturan, atau gunakan opsi URL.");
    }
  }
}