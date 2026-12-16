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

---

## 6. Referensi Dataset, Library, Sumber Data, dan API

### 6.1 Dataset dan sumber data

Eksperimen Data Science menggunakan dua file dataset yang tersedia pada folder `data-science/dataset/`:

| Dataset | Ukuran awal | Kolom penting | Kegunaan |
|---|---:|---|---|
| `inventory.csv` | 1.688 baris, 18 kolom | `sku`, `brand`, `model`, `processor`, `ram_gb`, `storage_gb`, `storage_type`, `gpu`, `screen_inches`, `condition`, `category`, `target_usage`, `price`, `stock`, `year` | Master inventaris dan atribut laptop; menjadi sumber utama eksperimen prediksi harga. |
| `transactions.csv` | 2.310 baris, 13 kolom | `transaction_id`, `transaction_date`, `sku`, `brand`, `quantity_sold`, `unit_cost`, `unit_selling_price`, `discount_pct`, `payment_method`, `sales_channel`, `customer_city`, `transaction_status`, `salesperson` | Analisis transaksi dan penjualan; dihubungkan dengan inventaris menggunakan `sku`. |

**Asal dan karakteristik data:** notebook menyatakan dataset yang digunakan merupakan dataset sintetis/demonstrasi. Data ini digunakan untuk menunjukkan alur data understanding, data cleaning, EDA, analisis bisnis, dan eksperimen Machine Learning. Dataset tersebut tidak boleh dianggap sebagai data operasional aktual CV. Mediasuja atau representasi seluruh pasar laptop.

Hasil preprocessing yang tercatat pada notebook:

| Pemeriksaan | Inventory | Transactions |
|---|---:|---:|
| Baris awal | 1.688 | 2.310 |
| Baris setelah cleaning | 1.574 | 2.310 |
| Missing values pada audit akhir | 0 | 270 |
| Duplikasi kunci setelah cleaning | 0 SKU | 0 `transaction_id` |

Integrasi transaksi dengan inventaris menghasilkan 2.264 baris transaksi yang cocok berdasarkan SKU dan 46 baris yang tidak memiliki pasangan inventaris. Nilai yang tidak tersedia pada data transaksi dipertahankan sesuai konteks kolomnya; baris transaksi tidak dihapus hanya karena sebagian atribut kosong.

Artefak hasil analisis yang digunakan oleh GenAI Service disimpan pada `genai-service/data/`, antara lain:

- `inventory_clean.csv` dan `transactions_clean.csv`
- `brand_stock_distribution.csv` dan `stock_by_condition.csv`
- `price_descriptive_statistics.csv` dan `most_sold_specifications.csv`
- `business_summary.csv` dan `business_recommendations.csv`
- `correlation_matrix.csv`, `model_comparison.csv`
- `data_quality_audit.csv` dan `brand_model_audit.csv`

`DataContextService` membaca artefak CSV tersebut sebagai konteks analitik. Untuk informasi katalog dan stok terkini, basis data MariaDB/MySQL pada aplikasi tetap menjadi sumber kebenaran utama; CSV hasil analisis bukan pengganti inventaris aktual.

### 6.2 Library dan teknologi yang digunakan

**Data Science dan Machine Learning**

| Library / modul | Kegunaan |
|---|---|
| `pandas` | Membaca, membersihkan, menggabungkan, dan menganalisis dataset tabular. |
| `numpy` | Operasi numerik dan pemeriksaan nilai prediksi. |
| `matplotlib` | Visualisasi distribusi harga dan hasil evaluasi. |
| `seaborn` | Visualisasi eksploratif. |
| `scikit-learn` | Pembagian data, preprocessing, pipeline, model regresi, dan metrik evaluasi. |
| `joblib` | Menyimpan pipeline model terpilih ke artefak `.joblib`. |
| `json` | Menyimpan metadata model dalam format JSON. |
| `google.colab` | Mengunggah dataset dan mengunduh artefak ketika notebook dijalankan di Google Colab. |

Versi yang tercatat pada salah satu eksekusi notebook: scikit-learn 1.6.1, joblib 1.6.0, NumPy 2.4.6, dan pandas 2.2.3. Versi runtime dapat berbeda apabila notebook dijalankan kembali pada lingkungan yang berbeda. Dependensi utama proyek Data Science dicantumkan pada `data-science/requirements.txt`.

**GenAI Service dan API**

| Library | Kegunaan |
|---|---|
| `fastapi` | Menyediakan REST API untuk health check, generasi deskripsi, assistant, dan prediksi harga. |
| `uvicorn` | Menjalankan aplikasi FastAPI sebagai ASGI server. |
| `pydantic` | Validasi dan definisi skema request/response. |
| `httpx` | HTTP client asynchronous untuk memanggil API penyedia model. |
| `pandas` | Membaca artefak CSV dan membentuk input inference. |
| `scikit-learn` | Menjalankan pipeline preprocessing dan model regresi tersimpan. |
| `joblib` | Memuat artefak model regresi. |
| `python-dotenv` | Memuat konfigurasi environment dari file `.env`. |
| `pytest` | Menjalankan pengujian unit layanan. |
| `truststore` | Menggunakan trust store sertifikat sistem untuk koneksi TLS apabila tersedia. |

Dependensi dan rentang versinya tercatat pada `genai-service/requirements.txt`. Frontend dan backend aplikasi menggunakan React, Vite, Express, Axios, Zod, dan `mysql2`; dependensi JavaScript lengkap tersedia pada `package.json`.

### 6.3 Referensi sumber data dan dokumentasi

- Dataset input: `data-science/dataset/inventory.csv` dan `data-science/dataset/transactions.csv`.
- Notebook analisis dan eksperimen: `data-science/notebook/Data_Analyst_For_LaptopHub.ipynb`.
- Dokumentasi analisis Data Science: `data-science/README_data_science.md`.
- Artefak konteks GenAI: `genai-service/data/README.md`.
- Kontrak integrasi layanan: `genai-service/docs/INTEGRATION.md`.
- Model terpilih: `genai-service/app/models/best_price_model.joblib`.
- Metadata model: `genai-service/app/models/model_metadata.json`.

Referensi dokumentasi library dan API:

- [Pandas Documentation](https://pandas.pydata.org/docs/)
- [NumPy Documentation](https://numpy.org/doc/)
- [Matplotlib Documentation](https://matplotlib.org/stable/)
- [Seaborn Documentation](https://seaborn.pydata.org/)
- [Scikit-learn Documentation](https://scikit-learn.org/stable/)
- [Joblib Documentation](https://joblib.readthedocs.io/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Pydantic Documentation](https://docs.pydantic.dev/)
- [HTTPX Documentation](https://www.python-httpx.org/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference/chat)
- [Gemini API Documentation](https://ai.google.dev/api/generate-content)

---

## 7. Evaluasi Model, Perbandingan, dan Pemilihan Model

### 7.1 Rancangan eksperimen

Prediksi harga laptop dirumuskan sebagai supervised learning dengan pendekatan **regression**. Target yang diprediksi adalah `price` dalam Rupiah (IDR), sedangkan fitur prediktor terdiri atas:

- Kategorikal: `brand`, `processor`, `storage_type`, `gpu`, `condition`, `category`, dan `target_usage`.
- Numerik: `ram_gb`, `storage_gb`, `screen_inches`, dan `year`.

Data yang memiliki target harga kosong dikeluarkan dari modeling sehingga diperoleh 1.574 baris. Data dibagi menggunakan `train_test_split` dengan rasio 80:20 dan `random_state=42`.

| Bagian | Jumlah |
|---|---:|
| Total data modeling | 1.574 |
| Data training (80%) | 1.259 |
| Data testing (20%) | 315 |

Preprocessing dilakukan dalam `Pipeline` dan `ColumnTransformer`. Fitur numerik menggunakan imputasi median dan `StandardScaler`, sedangkan fitur kategorikal menggunakan imputasi modus dan `OneHotEncoder(handle_unknown="ignore")`. Pipeline di-fit pada data training untuk mencegah data leakage.

### 7.2 Metrik evaluasi

| Metrik | Makna | Kriteria model lebih baik |
|---|---|---|
| MAE (Mean Absolute Error) | Rata-rata selisih absolut harga aktual dan prediksi, dalam Rupiah. | Lebih rendah |
| RMSE (Root Mean Squared Error) | Akar rata-rata kuadrat kesalahan; memberi penalti lebih besar pada kesalahan yang besar. | Lebih rendah |
| R² (Coefficient of Determination) | Proporsi variasi target yang dapat dijelaskan model dibanding baseline rata-rata. | Lebih tinggi |

R² bukan persentase prediksi yang benar atau accuracy. Nilai R² 0,8554 berarti model menjelaskan sekitar 85,54% variasi harga pada data testing dalam eksperimen ini.

### 7.3 Tabel perbandingan model

Hasil evaluasi pada 315 data testing:

| Model | MAE (Rp) ↓ | RMSE (Rp) ↓ | R² ↑ |
|---|---:|---:|---:|
| **Linear Regression** | **265.186,14** | **327.509,96** | **0,8554** |
| Random Forest Regression | 343.487,98 | 437.706,91 | 0,7417 |

Linear Regression menghasilkan MAE sekitar 22,79% lebih rendah dan RMSE sekitar 25,17% lebih rendah dibanding Random Forest. Nilai R² Linear Regression lebih tinggi sebesar 0,1137 atau 11,37 poin persentase.

### 7.4 Alasan pemilihan model

**Linear Regression dipilih sebagai model terbaik pada eksperimen ini** karena unggul pada seluruh metrik yang digunakan:

1. MAE lebih rendah, sehingga rata-rata selisih absolut antara harga aktual dan prediksi lebih kecil.
2. RMSE lebih rendah, sehingga kesalahan besar juga lebih terkendali dibanding model pembanding.
3. R² lebih tinggi, sehingga proporsi variasi harga yang dapat dijelaskan model pada data testing lebih besar.

Model yang dipilih disimpan sebagai `genai-service/app/models/best_price_model.joblib`, sedangkan nama model, daftar fitur, dan metrik evaluasi disimpan pada `genai-service/app/models/model_metadata.json`.

Kesimpulan ini berlaku pada dataset, fitur, konfigurasi, dan pembagian data yang digunakan. Hasil tersebut tidak menyatakan bahwa Linear Regression selalu lebih baik pada dataset lain.

---

## 8. Distribusi Target dan Penanganan Ketidakseimbangan Data

### 8.1 Mengapa distribusi kelas tidak diterapkan

Eksperimen LaptopHub merupakan **regresi**, bukan klasifikasi. Variabel target `price` berupa angka kontinu, bukan label kelas seperti `murah`, `menengah`, atau `mahal`. Oleh karena itu, distribusi kelas (*class distribution*) dan ketidakseimbangan kelas (*class imbalance*) tidak berlaku secara langsung pada target eksperimen ini.

Kolom seperti `condition`, `brand`, atau `category` merupakan fitur prediktor, bukan kelas target. Frekuensi kategori pada fitur tersebut tidak boleh disamakan dengan distribusi kelas target.

### 8.2 Penanganan yang diterapkan

- Tidak menggunakan SMOTE, Random Over-Sampling, atau Random Under-Sampling karena teknik tersebut ditujukan untuk permasalahan klasifikasi dan tidak sesuai secara langsung dengan target harga kontinu.
- Tidak menggunakan `class_weight`, karena model yang dibandingkan adalah estimator regresi pada eksperimen ini.
- Memeriksa distribusi numerik harga menggunakan statistik deskriptif, histogram, dan boxplot pada tahap EDA.
- Menggunakan train-test split 80:20 dengan `random_state=42` dan mengevaluasi model pada data testing yang sama.
- Menjaga preprocessing di dalam pipeline yang di-fit hanya pada data training.

Ringkasan distribusi numerik target `price` pada 1.574 baris inventory bersih:

| Statistik | Nilai |
|---|---:|
| Count | 1.574 |
| Mean | Rp3.914.752 |
| Standard deviation | Rp875.642 |
| Minimum | Rp2.000.000 |
| Q1 (25%) | Rp3.332.500 |
| Median (50%) | Rp3.850.000 |
| Q3 (75%) | Rp4.460.000 |
| Maximum | Rp7.550.000 |

Statistik tersebut menggambarkan sebaran nilai target numerik, bukan jumlah anggota kelas. Jika pada pengembangan berikutnya harga sengaja dikelompokkan menjadi label kategori untuk tugas klasifikasi, distribusi kelas harus dihitung ulang dan strategi penanganan ketidakseimbangan dipertimbangkan berdasarkan hasil tersebut.

---

## 9. Hasil Pengujian pada Data Uji

### 9.1 Hasil evaluasi

Model dievaluasi pada 315 baris data testing yang tidak digunakan untuk fitting. Hasil pengujian:

| Model | MAE (Rp) | RMSE (Rp) | R² |
|---|---:|---:|---:|
| Linear Regression | 265.186,14 | 327.509,96 | 0,8554 |
| Random Forest Regression | 343.487,98 | 437.706,91 | 0,7417 |

### 9.2 Validasi keluaran prediksi

Notebook melakukan pemeriksaan keluaran prediksi model terpilih dengan hasil berikut:

| Pemeriksaan | Hasil |
|---|---|
| Jumlah data testing sama dengan jumlah prediksi | `True` |
| Seluruh prediksi bernilai finite | `True` |
| Seluruh metrik evaluasi tersedia | `True` |
| Jumlah data testing | 315 |
| Jumlah prediksi | 315 |
| Jumlah prediksi finite | 315 |

Notebook juga menghasilkan visualisasi **Actual vs Predicted Price** untuk membandingkan harga aktual dengan hasil prediksi. Titik yang semakin dekat dengan garis diagonal menunjukkan prediksi yang semakin dekat dengan nilai aktual.

### 9.3 Batas interpretasi hasil uji

Hasil tersebut merupakan hasil pengujian pada satu skema hold-out 80:20 dengan `random_state=42`. Cross-validation, pengujian eksternal pada data aktual yang berizin, dan pemantauan performa setelah data diperbarui belum tercatat sebagai hasil eksperimen ini. Estimasi harga karena itu harus diperlakukan sebagai referensi pendukung, bukan harga pasar yang pasti.

---

## 10. Dokumentasi Kontrak API dan Skema Request/Response FastAPI

GenAI Service menggunakan FastAPI dengan prefix `/api/v1`. Dokumentasi OpenAPI interaktif tersedia ketika layanan dijalankan pada `http://127.0.0.1:8000/docs`.

### 10.1 Daftar endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/api/v1/health` | Memeriksa status layanan, ketersediaan konteks data, dan konfigurasi provider. |
| `POST` | `/api/v1/generate-description` | Menghasilkan draf deskripsi produk dengan konteks data dan provider OpenAI atau Gemini. |
| `POST` | `/api/v1/assistant/chat` | Memproses pertanyaan asisten percakapan menggunakan OpenAI dan konteks produk/analitik yang dikirim backend. |
| `POST` | `/api/v1/predict-price` | Menjalankan inference model regresi harga laptop. |

Endpoint internal dapat memerlukan header `X-GenAI-Key` apabila `GENAI_SERVICE_API_KEY` dikonfigurasi. Kunci tersebut hanya digunakan pada komunikasi antarlayanan dan tidak boleh diletakkan di frontend atau dokumentasi publik.

### 10.2 Generate product description

**Endpoint:** `POST /api/v1/generate-description`

Request divalidasi dengan `GenerateDescriptionRequest` dan `ProductSpec` pada `genai-service/app/schemas/product.py`.

Contoh request:

```json
{
  "product": {
    "brand": "Lenovo",
    "model": "ThinkPad T14 Gen 2",
    "processor": "Intel Core i5-1135G7",
    "ram_gb": 16,
    "storage_gb": 512,
    "storage_type": "SSD",
    "gpu": "Intel Iris Xe",
    "screen_inches": 14,
    "condition": "Bekas",
    "price": 6250000,
    "stock": 3
  },
  "provider": "openai",
  "language": "id",
  "tone": "professional"
}
```

Ketentuan skema utama:

- `condition`: hanya `Baru` atau `Bekas`.
- `provider`: `openai` atau `gemini`.
- `language`: `id` atau `en`.
- `tone`: `professional`, `friendly`, atau `concise`.
- Field spesifikasi wajib mengikuti tipe dan batasan `ProductSpec`; field tambahan ditolak (`extra="forbid"`).

Contoh bentuk response sukses:

```json
{
  "success": true,
  "data": {
    "title": "Judul produk hasil generasi",
    "description": "Draf deskripsi produk",
    "highlights": ["Poin keunggulan produk"],
    "target_users": ["Target pengguna"],
    "data_context": ["Informasi konteks yang digunakan"],
    "provider": "openai",
    "model": "nama-model-provider",
    "warning": []
  }
}
```

`data` mengikuti `DescriptionResult`: `title`, `description`, `highlights`, `target_users`, `data_context`, `provider`, `model`, dan `warning`.

### 10.3 Assistant chat

**Endpoint:** `POST /api/v1/assistant/chat`

Contoh request:

```json
{
  "message": "Rekomendasikan laptop untuk programming dengan RAM minimal 16 GB.",
  "products": [
    {
      "brand": "Lenovo",
      "model": "ThinkPad T14 Gen 2",
      "processor": "Intel Core i5-1135G7",
      "ram_gb": 16,
      "storage_gb": 512,
      "storage_type": "SSD",
      "gpu": "Intel Iris Xe",
      "screen_inches": 14,
      "condition": "Bekas",
      "price": 6250000,
      "stock": 3
    }
  ],
  "conversation": [
    {
      "role": "user",
      "content": "Saya mencari laptop untuk programming."
    }
  ],
  "analytics_context": {}
}
```

Skema `ChatRequest` menerima `message`, daftar `products`, riwayat `conversation`, dan `analytics_context`. Riwayat percakapan menggunakan role `user` atau `assistant`; jumlah pesan dan panjang teks dibatasi pada skema Pydantic.

Contoh response sukses:

```json
{
  "success": true,
  "data": {
    "answer": "Jawaban asisten berdasarkan konteks yang diterima.",
    "model": "nama-model-openai",
    "source": "openai+live-mariadb"
  }
}
```

Asisten menggunakan data produk aktual yang dikirim backend sebagai sumber informasi katalog/stok, sedangkan konteks analitik menjadi informasi tambahan. API key OpenAI digunakan di sisi server.

### 10.4 Price prediction

**Endpoint:** `POST /api/v1/predict-price`

Contoh request:

```json
{
  "brand": "Lenovo",
  "processor": "Intel Core i5-1135G7",
  "ram_gb": 16,
  "storage_gb": 512,
  "storage_type": "SSD",
  "gpu": "Intel Iris Xe",
  "screen_inches": 14,
  "condition": "Bekas",
  "category": "Business",
  "target_usage": "Office",
  "year": 2022
}
```

Field pada `PredictionRequest` didefinisikan sebagai opsional dan dapat bernilai `null`. Namun, proses inference tetap memerlukan fitur yang didukung pipeline model dan metadata model. Service memeriksa fitur yang dibutuhkan sebelum menjalankan `model.predict()`.

Contoh response sukses:

```json
{
  "success": true,
  "data": {
    "predicted_price": 6250000.0,
    "currency": "IDR",
    "model": "Linear Regression",
    "metrics": {
      "MAE": 265186.13752343616,
      "RMSE": 327509.96369317145,
      "R2": 0.8553999694144095
    }
  }
}
```

Angka `predicted_price` pada contoh hanya ilustrasi format response, bukan hasil inference aktual untuk request contoh tersebut.

### 10.5 Health check

**Endpoint:** `GET /api/v1/health`

Contoh bentuk response:

```json
{
  "status": "ok",
  "service": "laptophub-genai",
  "data_context": "loaded",
  "providers_configured": {
    "openai": true,
    "gemini": true
  }
}
```

Nilai status dan konfigurasi provider bergantung pada kondisi layanan saat endpoint dipanggil.

### 10.6 Integrasi antarlayanan dan sumber API eksternal

Alur integrasi utama:

1. React frontend mengirim request ke backend Express.
2. Express melakukan autentikasi/otorisasi dan meneruskan request yang relevan ke FastAPI.
3. FastAPI memvalidasi payload menggunakan Pydantic.
4. Untuk generasi deskripsi, `DataContextService` membaca artefak CSV dan `GenerationService` memanggil provider yang dipilih.
5. Untuk prediksi harga, `PricePredictionService` memuat `best_price_model.joblib` dan menjalankan inference.
6. FastAPI mengembalikan response JSON ke Express, kemudian hasil diteruskan ke frontend.

API eksternal yang digunakan pada implementasi:

| Provider | Endpoint eksternal | Kegunaan |
|---|---|---|
| OpenAI | `POST https://api.openai.com/v1/chat/completions` | Generasi deskripsi dan assistant chat. |
| Google Gemini | `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` | Alternatif provider untuk generasi deskripsi produk. |

API key provider disimpan sebagai environment variable server-side. Jangan menuliskan nilai API key, password, atau secret aktual di README, notebook, screenshot, maupun repository.

---

## 11. Lokasi Bukti pada Repository

| Kebutuhan bukti | Lokasi file |
|---|---|
| Referensi dataset dan alur preprocessing | `data-science/README_data_science.md` |
| Notebook preprocessing, training, dan evaluasi | `data-science/notebook/Data_Analyst_For_LaptopHub.ipynb` |
| Hasil perbandingan model | `genai-service/data/model_comparison.csv` |
| Artefak model terpilih | `genai-service/app/models/best_price_model.joblib` |
| Metadata fitur dan evaluasi model | `genai-service/app/models/model_metadata.json` |
| Pembacaan konteks CSV | `genai-service/app/services/context_service.py` |
| Skema request/response deskripsi | `genai-service/app/schemas/product.py` |
| Endpoint deskripsi | `genai-service/app/api/routes/description.py` |
| Endpoint assistant | `genai-service/app/api/routes/assistant.py` |
| Skema dan endpoint prediksi harga | `genai-service/app/api/routes/prediction.py` |
| Implementasi inference model | `genai-service/app/services/prediction_service.py` |
| Registrasi router FastAPI | `genai-service/app/main.py` |
| Kontrak integrasi tambahan | `genai-service/docs/INTEGRATION.md` |
| Dependensi Data Science | `data-science/requirements.txt` |
| Dependensi GenAI | `genai-service/requirements.txt` |
| Dependensi frontend/backend | `package.json` |

**Catatan verifikasi:** tabel, metrik, dan skema di atas mengikuti artefak notebook serta source code yang tersedia pada paket project yang diperiksa. Jika dataset, model, skema API, atau dependency berubah, jalankan ulang notebook dan perbarui dokumentasi serta artefak yang terkait.
