# Pageraji Walk

**[Buka Pageraji Walk](https://mifdha99.github.io/pageraji-walk/)**

Jelajahi pertigaan Jalan Gedong Papak di Pageraji, Kecamatan Cilongok, Banyumas. Karakter bergerak hingga **100 meter** dari [pin awal](https://www.google.com/maps/search/?api=1&query=-7.4009092%2C109.1586991). Angka di peta menunjukkan jarak lurus dari pin.

## Mulai

| Aksi | HP | Komputer |
| --- | --- | --- |
| Berjalan | Geser joystick atau ketuk permukaan jalan | WASD, panah, atau klik jalan |
| Melihat sekeliling | Geser area 3D | Seret mouse atau tekan Q dan E |
| Mendekat atau menjauh | Cubit dua jari | Gulir roda mouse |
| Berlari | Ketuk ikon pelari | Tahan Shift |
| Mengganti sudut pandang | Ketuk ikon mata atau orang | C |
| Memilih lokasi | Ketuk peta kecil | P |
| Kembali ke pertigaan | Ketuk ikon bidik | R |
| Suara alam, layar penuh, bantuan | Gunakan tombol di atas | M, F, H |

## Foto jalan dan karakter

Pilih **Street View** untuk membuka foto 360° yang paling dekat dari tujuh titik. Tersedia pertigaan dan dua titik di setiap ruas menuju utara, selatan, dan barat. Pilih **Ikuti karakter** untuk menampilkan model dan foto sekaligus. Saat karakter bergerak di area 3D, panel foto berganti titik secara bertahap.

Panorama dikendalikan oleh Google. Menavigasi foto tidak menggerakkan karakter. Pembatas 100 m hanya berlaku pada karakter di model. Jika sematan tidak tersedia, ikon panah keluar membuka lokasi di Google Maps. Tidak ada salinan foto Street View di repositori.

## Cakupan 3D

Setiap satuan ruang horizontal mewakili satu meter. Model memakai tiga ruas jalan dan 31 tapak bangunan dari area sekitar pin, termasuk bangunan di luar lingkaran sebagai latar. Garis tengah dan sambungan jalan disesuaikan dekat pertigaan. Rumah, toko, sekolah, tanaman, kontur, dan warna merupakan interpretasi artistik. Gunakan peta resmi untuk navigasi.

## Menjalankan proyek

Tidak ada tahap kompilasi server. Dari direktori proyek, jalankan `python3 -m http.server 8080` lalu buka [localhost](http://localhost:8080/). WebGL 2 dipakai bila tersedia. Jika dinonaktifkan, renderer Canvas memakai prosesor untuk menggambar model yang sama. Kecepatan dan tingkat detail bergantung pada perangkat. Panorama memerlukan koneksi ke Google Maps. GitHub Pages menggunakan direktori utama branch `main`.

- `area.js` berisi koordinat lokal, dengan X positif ke timur dan Z positif ke selatan.
- `geo.js` mengatur jari-jari, pusat, arah jalan, halangan, dan titik pindah.
- `world.js`, `terrain.js`, `kit.js`, `garden.js`, dan `buildings.js` membentuk pemandangan. `cpu.js` merender geometri pada perangkat tanpa WebGL 2. `walker.js` mengatur sendi dan langkah karakter.
- `main.js` mengatur input, gerak, dan tampilan. `street.js` memuat pilihan panorama resmi. `radar.js` menggambar peta.
- `node tests/geo.mjs` menguji batas lingkaran, jumlah titik panorama, dan posisi awal.

## Sumber dan lisensi

- Data jalan dan bangunan © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright), diolah dari [ekstrak sekitar pertigaan](https://api.openstreetmap.org/api/0.6/map?bbox=109.15765,-7.40190,109.15978,-7.39995). Data geografis turunan tersedia di `area.js` dan `geo.js` berdasarkan [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [Google Street View](https://www.google.com/streetview/) disajikan melalui pemutar resmi Google Maps. Panorama yang dipilih menampilkan rekaman Mei 2026 saat diperiksa. Ketersediaan dan tanggal foto mengikuti Google.
- [Three.js r176](https://threejs.org/) dan RoundedBoxGeometry dibundel secara lokal. [Lisensi MIT](assets/three-LICENSE.txt).
- Plus Jakarta Sans dari [Fontsource](https://fontsource.org/fonts/plus-jakarta-sans), [SIL Open Font License](assets/jakarta-LICENSE.txt).
- Tekstur [aspal](https://polyhaven.com/a/aerial_asphalt_01), [tanah](https://polyhaven.com/a/brown_mud_dry), [rumput](https://polyhaven.com/a/grass_ground), [batang palem](https://polyhaven.com/a/palm_tree_bark), [genteng](https://polyhaven.com/a/roof_tiles), serta [langit](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) dari [Poly Haven, CC0](https://polyhaven.com/license).
