# Halte Pelabuhan

Diorama 3D halte kecil di tepi pelabuhan. Adegan, model, dan tekstur dibuat secara prosedural dengan Three.js.

## Jalankan

Dari root proyek, jalankan server statis dengan Python 3.

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Buka `http://localhost:3000/` di peramban yang mendukung WebGL 2. Three.js r180 sudah disertakan, sehingga tidak perlu menginstal paket atau mengambil aset dari internet.

## Deploy ke Vercel

Impor repo `lazzyisbored/samurai` ke Vercel, pilih preset **Other**, dan pilih `main` sebagai production branch. Biarkan pengaturan build, instalasi, dan output mengikuti `vercel.json`. Vercel menyajikan hasil build statis di `dist/`.

Untuk menguji output yang sama secara lokal, jalankan `node scripts/build.mjs` dari root repo lalu `python3 -m http.server 3000 --directory dist`.

## Kontrol

- Seret kanvas untuk memutar kamera. Gunakan roda gulir atau cubit layar untuk memperbesar.
- Pilih **Serong** atau **Depan** untuk berpindah sudut pandang. Tombol **↺** mengembalikan kamera ke sudut awal.
- Pilih **Jalan-jalan**, lalu klik atau ketuk jalan di depan halte. Gunakan **WASD** atau tombol panah untuk berjalan dengan keyboard. Pilih **Jalan-jalan** lagi untuk kembali duduk.
- Saat kanvas berfokus, gunakan tombol panah untuk memutar, **+** dan **-** untuk memperbesar atau memperkecil, dan **Home** untuk mengatur ulang.

Lisensi MIT Three.js ada di [vendor/LICENSE](vendor/LICENSE).
