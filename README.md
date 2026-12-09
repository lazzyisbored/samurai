# Halte Pelabuhan

Diorama 3D halte kecil di tepi pelabuhan. Adegan, model, dan tekstur dibuat secara prosedural dengan Three.js.

## Jalankan

Dari root proyek, jalankan server statis dengan Python 3.

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Buka `http://localhost:8000/` di peramban yang mendukung WebGL 2. Three.js r180 sudah disertakan, sehingga tidak perlu menginstal paket atau mengambil aset dari internet.

## Kontrol

- Seret kanvas untuk memutar kamera. Gunakan roda gulir atau cubit layar untuk memperbesar.
- Pilih **Serong** atau **Depan** untuk berpindah sudut pandang. Tombol **↺** mengembalikan kamera ke sudut awal.
- Saat kanvas berfokus, gunakan tombol panah untuk memutar, **+** dan **-** untuk memperbesar atau memperkecil, dan **Home** untuk mengatur ulang.

Lisensi MIT Three.js ada di [vendor/LICENSE](vendor/LICENSE).
