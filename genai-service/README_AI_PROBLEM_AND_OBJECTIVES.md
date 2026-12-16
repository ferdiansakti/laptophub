# Permasalahan dan Tujuan Pengembangan Model AI LaptopHub

## 1. Latar Belakang dan Permasalahan

Operasional bisnis retail laptop membutuhkan informasi produk yang lengkap, konsisten, dan mudah diakses. Informasi tersebut mencakup merek, model, prosesor, kapasitas RAM, penyimpanan, GPU, ukuran layar, kondisi produk, harga, dan ketersediaan stok. Ketika informasi produk tersebar pada berbagai file atau kanal komunikasi, staf dapat membutuhkan waktu dan usaha tambahan untuk mencari spesifikasi, memastikan ketersediaan produk, membandingkan beberapa laptop, serta menyiapkan deskripsi produk untuk kebutuhan katalog.

Selain pengelolaan informasi produk, terdapat kebutuhan untuk memperoleh referensi estimasi harga berdasarkan spesifikasi laptop. Penentuan harga membutuhkan pertimbangan berbagai atribut produk, sehingga pendekatan yang hanya mengandalkan pemeriksaan manual dapat menjadi kurang praktis ketika jumlah variasi produk bertambah. Namun, estimasi yang dihasilkan tetap perlu diperlakukan sebagai referensi pendukung, bukan sebagai harga pasar yang pasti.

Penyusunan konten produk juga membutuhkan waktu, terutama ketika staf harus merangkai spesifikasi teknis menjadi deskripsi yang lebih mudah dipahami calon pembeli. Di sisi lain, calon pembeli atau pengguna internal dapat mengajukan pertanyaan mengenai spesifikasi, harga, stok, perbandingan, dan rekomendasi laptop. Pertanyaan tersebut memerlukan jawaban yang relevan dengan informasi katalog dan inventaris yang tersedia.

Berdasarkan kebutuhan tersebut, LaptopHub mengembangkan komponen AI yang terintegrasi dengan sistem katalog dan inventaris untuk mendukung estimasi harga, penyusunan konten produk, serta pencarian informasi melalui asisten percakapan.

## 2. Permasalahan yang Ingin Diselesaikan

Pengembangan komponen AI LaptopHub diarahkan untuk membantu menjawab beberapa permasalahan berikut:

1. **Estimasi harga berdasarkan spesifikasi produk.** Diperlukan pendekatan berbasis data untuk memperkirakan harga laptop berdasarkan atribut seperti merek, prosesor, RAM, kapasitas dan jenis penyimpanan, GPU, ukuran layar, kondisi, kategori, target penggunaan, dan tahun produk.
2. **Penyusunan deskripsi produk.** Informasi spesifikasi teknis perlu diolah menjadi judul, deskripsi, poin keunggulan, dan saran target pengguna yang lebih terstruktur sehingga dapat membantu proses penyusunan konten katalog.
3. **Pencarian dan pemahaman informasi katalog.** Pengguna membutuhkan cara yang lebih praktis untuk menanyakan informasi produk, spesifikasi, stok, perbandingan, dan rekomendasi laptop tanpa harus menelusuri data satu per satu.
4. **Konsistensi jawaban dengan data yang tersedia.** Informasi stok dan katalog perlu merujuk pada data produk aktual di basis data. Sistem harus menghindari pembuatan informasi harga, stok, atau spesifikasi yang tidak didukung oleh data.
5. **Dukungan keputusan operasional.** Hasil analisis dan prediksi perlu disajikan sebagai informasi pendukung. Keputusan harga, pengadaan, dan publikasi konten tetap memerlukan pemeriksaan serta pertimbangan manusia.

## 3. Tujuan Pengembangan Model dan Fitur AI

Secara umum, pengembangan AI pada LaptopHub bertujuan mengintegrasikan Machine Learning dan Generative AI untuk membantu pengelolaan informasi produk serta mendukung proses pencarian dan pengambilan keputusan pada konteks retail laptop.

### 3.1 Machine Learning: Estimasi Harga Laptop

Komponen Machine Learning dikembangkan untuk memperkirakan harga laptop dalam Rupiah (IDR) berdasarkan karakteristik atau spesifikasi produk. Permasalahan ini dirumuskan sebagai **supervised learning dengan pendekatan regression**, karena variabel target berupa nilai harga numerik kontinu.

Tujuan pengembangannya adalah:

- Mempelajari hubungan antara atribut laptop dan harga berdasarkan data yang digunakan dalam eksperimen.
- Menghasilkan estimasi harga dari fitur produk yang didukung oleh pipeline model.
- Membandingkan model regresi untuk memilih model dengan hasil evaluasi yang lebih baik pada pembagian data pengujian yang digunakan.
- Menyediakan informasi estimasi beserta identitas model dan metrik evaluasinya agar hasil dapat ditinjau oleh pengguna.
- Memberikan referensi tambahan dalam mempertimbangkan harga, bukan menggantikan verifikasi harga pasar atau keputusan penetapan harga oleh manusia.

Model yang dibandingkan dalam eksperimen adalah Linear Regression dan Random Forest Regression. Berdasarkan artefak evaluasi yang tercatat, Linear Regression dipilih karena menghasilkan MAE dan RMSE lebih rendah serta R² lebih tinggi pada data testing yang digunakan.

Fitur prediktor yang tercatat pada metadata model meliputi:

| Kelompok | Fitur |
|---|---|
| Kategorikal | `brand`, `processor`, `storage_type`, `gpu`, `condition`, `category`, `target_usage` |
| Numerik | `ram_gb`, `storage_gb`, `screen_inches`, `year` |
| Target | `price` |

### 3.2 Generative AI: Pembuatan Deskripsi Produk

Fitur generasi deskripsi produk dikembangkan untuk membantu menyusun konten produk berdasarkan informasi laptop yang terstruktur dan konteks data yang tersedia.

Tujuan pengembangannya adalah:

- Mengubah spesifikasi produk menjadi draf judul dan deskripsi yang lebih mudah dibaca.
- Menghasilkan poin-poin keunggulan produk dan saran target pengguna apabila didukung oleh hasil generasi.
- Memanfaatkan konteks data yang tersedia sebagai informasi pendukung dalam penyusunan konten.
- Membantu mempercepat proses awal penulisan konten katalog.
- Menyediakan hasil dalam bentuk draf yang tetap dapat diperiksa, disunting, dan disetujui oleh administrator sebelum dipublikasikan.

Konten yang dihasilkan AI tidak langsung dianggap sebagai informasi final. Administrator tetap bertanggung jawab memeriksa kesesuaian deskripsi dengan spesifikasi produk sebenarnya.

### 3.3 Generative AI: Asisten Percakapan LaptopHub

Asisten percakapan dikembangkan untuk membantu pengguna memperoleh informasi seputar produk dan inventaris laptop melalui pertanyaan dalam bahasa alami.

Tujuan pengembangannya adalah:

- Membantu pencarian dan penemuan produk laptop dalam katalog.
- Menjawab pertanyaan mengenai spesifikasi dan ketersediaan stok berdasarkan data produk aktual.
- Membantu membandingkan produk dan memberikan rekomendasi berdasarkan kebutuhan yang disampaikan pengguna serta informasi yang tersedia.
- Mengarahkan pertanyaan terkait estimasi harga ke endpoint prediksi Machine Learning ketika pola pertanyaan tersebut terdeteksi.
- Memanfaatkan konteks katalog dan analitik untuk mendukung jawaban pada pertanyaan yang relevan.
- Menyampaikan keterbatasan informasi ketika data tidak tersedia atau tidak mencukupi, serta mengarahkan pertanyaan di luar cakupan LaptopHub secara sopan.

Untuk informasi produk dan stok terkini, data MariaDB/MySQL menjadi sumber kebenaran utama. Konteks dari berkas analitik dapat digunakan sebagai informasi tambahan, bukan sebagai pengganti data inventaris aktual.

## 4. Ruang Lingkup dan Batasan

Pengembangan AI LaptopHub merupakan bagian dari MVP/prototipe platform pengelolaan inventaris dan business intelligence retail laptop. Ruang lingkup dan batasannya meliputi:

- Model prediksi harga menghasilkan estimasi berdasarkan pola pada dataset dan fitur yang digunakan saat pelatihan. Hasilnya bukan jaminan harga jual atau harga pasar terkini.
- Kinerja model pada data baru dapat berbeda dari hasil evaluasi pada data testing. Perubahan pasar, kondisi laptop, garansi, aksesori, lokasi, dan permintaan dapat memengaruhi harga aktual.
- Hasil prediksi bergantung pada ketersediaan dan kesesuaian fitur input dengan pipeline preprocessing model.
- Generative AI menghasilkan draf konten dan jawaban berdasarkan input, konteks, serta konfigurasi penyedia model. Hasilnya tetap perlu ditinjau karena dapat mengandung kekeliruan.
- Informasi stok dan katalog terkini harus mengacu pada basis data aplikasi, bukan pada asumsi atau konteks analitik statis.
- Rekomendasi yang dihasilkan sistem merupakan dukungan informasi dan tidak menggantikan verifikasi maupun keputusan manusia.
- Dataset analisis yang disertakan dalam proyek merupakan data demonstrasi/sintetis sebagaimana dijelaskan pada dokumentasi analisis; hasilnya tidak boleh dianggap mewakili seluruh kondisi bisnis retail laptop nyata.

## 5. Hasil yang Diharapkan

Melalui pengembangan komponen AI tersebut, LaptopHub diharapkan dapat:

1. Menyediakan referensi estimasi harga laptop berdasarkan spesifikasi produk.
2. Membantu administrator menyiapkan draf deskripsi produk secara lebih terstruktur.
3. Mempermudah pengguna mencari informasi, memahami spesifikasi, memeriksa stok, serta membandingkan produk.
4. Mengintegrasikan kemampuan Machine Learning dan Generative AI ke dalam alur aplikasi yang sama.
5. Mendukung proses operasional dan pengambilan keputusan berbasis data dengan tetap mempertahankan validasi serta pertimbangan manusia.

Dengan demikian, AI pada LaptopHub berperan sebagai teknologi pendukung pengelolaan informasi dan layanan katalog laptop, bukan sebagai pengganti keseluruhan proses bisnis maupun keputusan administrator.
