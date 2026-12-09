# Jalan Pesisir

Tur skuter 3D di pedesaan pesisir. Jalan bercabang, permukiman, perbukitan, dan permukaan laut dibangun secara prosedural dengan Three.js.

## Jalankan

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Buka `http://localhost:3000/` di peramban yang mendukung WebGL 2. Three.js sudah disertakan dan tidak perlu diunduh saat permainan berjalan.

## Kontrol

- Gunakan **WASD** atau tombol panah untuk melaju, mengerem atau mundur, dan berbelok. Di ponsel, tahan tombol arah di layar.
- Pilih **Mulai jalan** untuk melaju otomatis. Gunakan tombol kiri dan kanan untuk mengambil cabang di persimpangan.
- Pilih **Jeda** untuk berhenti atau **↺** untuk kembali ke titik awal.

## Deploy ke Vercel

Impor repo `lazzyisbored/samurai` ke Vercel dengan preset **Other** dan production branch `main`. Pengaturan di `vercel.json` menjalankan `node scripts/build.mjs` dan menyajikan direktori `dist/`.

Lisensi MIT Three.js tersedia di [vendor/LICENSE](vendor/LICENSE).
