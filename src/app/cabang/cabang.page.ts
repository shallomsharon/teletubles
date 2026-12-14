import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage implements OnInit {

  constructor(private cdr: ChangeDetectorRef) { }

  map: any;
  markerLokasi: any;
  lat: number = 0;
  lon: number = 0;

  cabangList = [
    {
      nama: 'Cabang Tenggilis',
      alamat: 'Jl. Raya Kalirungkut, Kali Rungkut, Surabaya',
      jam: '08.00 - 21.00 WIB',
      lat: -7.3204,
      lon: 112.7685,
    },
    {
      nama: 'Cabang Ngagel',
      alamat: 'Jl. Ngagel Jaya Selatan No. 169, Surabaya',
      jam: '09.00 - 20.00 WIB',
      lat: -7.2918,
      lon: 112.7489,
    },
  ];

  ngOnInit() {
  }

  ionViewDidEnter() {
    this.initializeMap();
  }

  ionViewWillLeave() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  getCoordinates() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.lat = position.coords.latitude;
          this.lon = position.coords.longitude;
          this.initializeMap();
          this.cdr.markForCheck();
        },
        (error) => {
          console.error('Error getting location', error);
          // Tetap tampilkan peta cabang walau izin lokasi ditolak/gagal
          this.initializeMap();
        }
      );
    } else {
      console.error('Geolocation is not supported in this browser.');
      this.initializeMap();
    }
  }

  initializeMap() {
    if (this.map) {
      this.map.remove();
    }

    // Pusatkan peta di cabang pertama
    this.map = L.map('map').setView(
      [this.cabangList[0].lat, this.cabangList[0].lon],
      12
    );

    const googleStreets = L.tileLayer(
      'http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);

    var markerIcon = L.icon({
      iconUrl:
        'https://toppng.com/uploads/preview/in-location-map-icon-navigation-symbol-ma-google-maps-marker-blue-11562916561qaf3tyejum.png',
      iconSize: [50, 50],
      iconAnchor: [25, 50],
    });

    // Tampilkan semua marker cabang + popup info saat diklik
    for (let cabang of this.cabangList) {
      const markerCabang = L.marker([cabang.lat, cabang.lon], {
        icon: markerIcon,
      });
      markerCabang.bindPopup(
        `<b>${cabang.nama}</b><br>${cabang.alamat}<br>Jam Operasional: ${cabang.jam}`
      );
      markerCabang.addTo(this.map);
    }

    // Opsional: tampilkan marker posisi user saat ini jika koordinat GPS didapat
    if (this.lat !== 0 && this.lon !== 0) {
      this.markerLokasi = L.marker([this.lat, this.lon], {
        icon: markerIcon,
      });
      this.markerLokasi.bindPopup('<b>Lokasi Anda</b>');
      this.markerLokasi.addTo(this.map);
    }

    setTimeout(() => {
      this.map.invalidateSize();
    }, 200);
  }
}
