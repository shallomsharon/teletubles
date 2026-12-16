import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Barang } from '../barang';
import { Dexieservice } from '../dexieservice';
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

  base64: any = '';
  imageType: string = 'URL';
  new_url = '';

  arr_price: number[] = [];
  public alertButtons = ['OK'];
  constructor(
    private barang: Barang,
    private router: Router,
    private fb: FormBuilder,
    private dex: Dexieservice
  ) { }

  ngOnInit() {
    this.buildForm();
  }

  ionViewWillEnter() {
    this.buildForm();
    this.imageType = 'URL';
    this.new_url = '';
    this.base64 = '';
    this.saving = false;
  }

  buildForm() {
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
      this.saving = true;

      this.barang.uploadImage(name, this.base64).subscribe(
        (response: any) => {
          if (response?.result === 'success') {
            alert('Photo uploaded');
            this.kirimProduk(name, price, stock, hargaBeli, response.url, description);
          } else {
            this.saving = false;
            alert(response?.message || 'Upload foto gagal.');
          }
        },
        (err) => {
          console.error('Gagal upload foto:', err);
          if (this.tidakAdaKoneksi(err)) {
            this.simpanOffline(name, price, stock, hargaBeli, '', description, this.base64);
          } else {
            this.saving = false;
            alert('Gagal mengunggah foto ke server. (kode ' + err.status + ')');
          }
          this.saving = false;
          alert('Gagal mengunggah foto ke server. (kode ' + err.status + ')');
        }
      );
    } else {
      this.saving = true;
      this.kirimProduk(name, price, stock, hargaBeli, this.new_url.trim(), description);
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
        (response: any) => {
          this.saving = false;
          if (response?.result === 'success') {
            this.router.navigate(['/produk']);
          } else {
            alert(response?.message || 'Gagal menambah produk.');
          }
        },
        (err) => {
          console.error('Gagal menambah produk', err);
          if (this.tidakAdaKoneksi(err)) {
            this.simpanOffline(name, price, stock, hargaBeli, imageUrl, description, '');
          } else {
            this.saving = false;
            alert('Gagal menambah produk. Pastikan server API sedang berjalan. (kode ' + err.status + ')');
          }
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

  private simpanOffline(
    name: string,
    price: number,
    stock: number,
    hargaBeli: number,
    imageUrl: string,
    description: string,
    base64: string
  ) {
    this.dex.addPending({
      name: name,
      price: price,
      stock: stock,
      hargaBeli: hargaBeli,
      description: description,
      image: imageUrl,
      base64: base64,
    })
      .then(async () => {
        const rows = await this.dex.getAllPending();
        console.log('[antrian] tersimpan, jumlah di pending sekarang:', rows.length);
        this.saving = false;
        alert('Sedang offline. Produk disimpan dan akan dikirim otomatis saat online.');
        this.router.navigate(['/produk']);
      })
      .catch(error => {
        this.saving = false;
        alert('Error saving offline: ' + error);
      })
  }

  private tidakAdaKoneksi(err: any): boolean {
    return err.status === 0 || err.status === 504 || !navigator.onLine;
  }
}