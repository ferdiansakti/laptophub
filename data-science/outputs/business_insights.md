# Ringkasan EDA LaptopHub

## Temuan
- Dataset sumber memiliki 10 baris; 10 baris tersisa setelah pembersihan.
- Terdapat 1 produk stok habis dan 5 produk dengan stok 1–2 unit.
- Merek dengan model terbanyak: Acer (2 model).
- Rata-rata harga: Rp7,209,700. Nilai inventaris indikatif: Rp163,938,000 (harga × stok, bukan nilai akuntansi).

## Rekomendasi
- Validasi stok produk yang habis sebelum informasi ketersediaan dikirim ke calon pembeli.
- Tinjau produk dengan stok 1–2 unit untuk menentukan apakah perlu pengadaan; keputusan akhir memerlukan data permintaan/penjualan.
- Gunakan SKU unik dan pembaruan satu sumber data agar informasi katalog konsisten.
- Jangan menyimpulkan tren penjualan atau permintaan dari dataset inventaris yang tidak memuat transaksi historis.

## Keterbatasan
- Analisis hanya menggambarkan snapshot inventaris; tidak memuat data transaksi atau historis.
- Dataset bawaan merupakan data sintetis untuk demonstrasi, bukan data aktual UMKM.
- Rekomendasi harus divalidasi dengan pemilik usaha sebelum menjadi keputusan operasional.
