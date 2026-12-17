# LaptopHub - Data Science & Machine Learning

> **End-to-end data analysis untuk mendukung pengelolaan inventaris laptop, analisis bisnis, dan eksperimen prediksi harga.**

LaptopHub merupakan proyek analisis data yang mencakup *data understanding*, *data wrangling*, *exploratory data analysis* (EDA), analisis bisnis, serta eksperimen Machine Learning untuk memprediksi harga laptop. Notebook ini disusun sebagai bagian dari **Data Science Asah 2026** pada proyek *LaptopHub - Smart Laptop Inventory and Business Intelligence Platform*.

---

## Daftar Isi

- [Gambaran Proyek](#gambaran-proyek)
- [Tujuan Analisis](#tujuan-analisis)
- [Struktur dan Sumber Data](#struktur-dan-sumber-data)
- [Alur Pengerjaan](#alur-pengerjaan)
- [Eksperimen Machine Learning](#eksperimen-machine-learning)
  - [Definisi Masalah](#1-definisi-masalah)
  - [Fitur dan Target](#2-fitur-dan-target)
  - [Pembagian Data](#3-pembagian-data-training-dan-testing)
  - [Preprocessing](#4-preprocessing)
  - [Pemeriksaan Keseimbangan Data](#41-pemeriksaan-keseimbangan-data)
  - [Model yang Dibandingkan](#5-model-yang-dibandingkan)
  - [Metrik Evaluasi](#6-metrik-evaluasi)
  - [Hasil Perbandingan](#7-hasil-perbandingan-model)
  - [Optimasi Model dan Hyperparameter Tuning](#71-optimasi-model-dan-hyperparameter-tuning)
  - [Analisis dan Pemilihan Model Terbaik](#8-analisis-dan-pemilihan-model-terbaik)
  - [Validasi Hasil](#9-validasi-hasil-prediksi)
- [Temuan Analisis Bisnis](#temuan-analisis-bisnis)
- [Artefak Keluaran](#artefak-keluaran)
- [Cara Menjalankan Notebook](#cara-menjalankan-notebook)
- [Batasan dan Pengembangan Lanjutan](#batasan-dan-pengembangan-lanjutan)
- [Kesimpulan](#kesimpulan)

---

## Gambaran Proyek

Pengelolaan inventaris laptop membutuhkan informasi yang konsisten mengenai merek, model, spesifikasi, kondisi, harga, dan jumlah stok. Data yang tersusun dengan baik dapat membantu proses pemantauan persediaan, analisis karakteristik produk, serta penyusunan informasi pendukung keputusan bisnis.

Melalui notebook ini, data inventaris dan transaksi diolah untuk menghasilkan dataset yang lebih terstruktur, ringkasan statistik, visualisasi, rekomendasi berbasis temuan, dan sebuah eksperimen prediksi harga laptop. Hasil analisis dapat menjadi bahan pendukung pengembangan Dashboard Business Intelligence LaptopHub.

Eksperimen Machine Learning merupakan **analisis pendukung**. Fokus utama notebook tetap pada pengolahan data dan jawaban atas pertanyaan bisnis yang ditetapkan dalam proyek.

## Business Understanding

### Latar Belakang dan Permasalahan Bisnis

Pengelolaan inventaris laptop membutuhkan data produk dan transaksi yang konsisten agar tim operasional dapat memantau ketersediaan barang, memahami karakteristik produk, mengidentifikasi spesifikasi yang diminati, serta memperoleh gambaran harga. Jika data inventaris dan transaksi dianalisis secara terpisah atau tidak memiliki kunci penghubung yang konsisten, proses penyusunan insight bisnis dan pemanfaatan data oleh aplikasi menjadi kurang efektif.

LaptopHub menggunakan data inventaris sebagai representasi katalog dan persediaan produk, sedangkan data transaksi digunakan untuk memahami aktivitas penjualan. Analisis Data Science dilakukan untuk mengubah kedua sumber tersebut menjadi informasi yang lebih terstruktur dan dapat dimanfaatkan oleh Dashboard Business Intelligence serta layanan GenAI.

### Tujuan Bisnis

1. Mengetahui merek dengan jumlah stok tertinggi dan terendah sebagai bahan pemantauan komposisi inventaris.
2. Memahami distribusi dan ringkasan harga laptop untuk memberikan gambaran rentang harga produk.
3. Mengidentifikasi kombinasi spesifikasi yang memiliki unit penjualan terbanyak berdasarkan transaksi yang dapat dipasangkan dengan data inventaris.
4. Memahami komposisi stok berdasarkan kondisi laptop.
5. Mengukur hubungan antara kapasitas RAM dan harga sebagai salah satu insight eksploratif.
6. Menyediakan dataset bersih dan ringkasan analitik dengan struktur yang dapat digunakan oleh tim Full-stack dan GenAI.

### Pertanyaan Bisnis dan Pemanfaatannya

| No. | Pertanyaan bisnis | Data utama | Pemanfaatan hasil |
|---|---|---|---|
| 1 | Merek laptop apa yang memiliki total stok terbanyak? | `inventory.csv` (`brand`, `stock`) | Memantau konsentrasi persediaan berdasarkan merek. |
| 2 | Bagaimana gambaran statistik harga laptop? | `inventory.csv` (`price`) | Memahami rentang, pusat, dan variasi harga produk. |
| 3 | Spesifikasi laptop apa yang memiliki unit penjualan terbanyak? | `transactions.csv` yang dipasangkan dengan `inventory.csv` melalui `sku` | Mengidentifikasi kombinasi spesifikasi dengan penjualan tertinggi pada data yang cocok. |
| 4 | Bagaimana distribusi jumlah stok berdasarkan kondisi laptop? | `inventory.csv` (`condition`, `stock`) | Memantau komposisi stok berdasarkan kondisi produk. |
| 5 | Merek laptop apa yang memiliki total stok paling sedikit? | `inventory.csv` (`brand`, `stock`) | Mengidentifikasi merek dengan persediaan relatif rendah. |
| 6 | Bagaimana hubungan kapasitas RAM dengan harga laptop? | `inventory.csv` (`ram_gb`, `price`) | Menyediakan insight korelasional untuk eksplorasi harga. |

**Batas interpretasi:** hasil EDA dan korelasi bersifat deskriptif/asosiatif. Temuan tersebut tidak dengan sendirinya membuktikan hubungan sebab-akibat atau menjamin pola yang sama pada seluruh pasar laptop.

---

## Tujuan Analisis

Notebook menjawab enam pertanyaan bisnis berikut:

1. Merek laptop apa yang memiliki total stok terbanyak?
2. Bagaimana gambaran statistik harga laptop?
3. Spesifikasi laptop apa yang memiliki unit penjualan terbanyak?
4. Bagaimana distribusi jumlah stok berdasarkan kondisi laptop?
5. Merek laptop apa yang memiliki total stok paling sedikit?
6. Bagaimana hubungan kapasitas RAM dengan harga laptop?

Selain itu, notebook menjalankan eksperimen tambahan untuk membandingkan **Linear Regression** dan **Random Forest Regression** dalam memprediksi harga laptop.

## Struktur dan Sumber Data

Notebook menggunakan dua sumber data:

| Dataset | Peran |
|---|---|
| `inventory.csv` | Data master inventaris dan atribut produk laptop. |
| `transactions.csv` | Data transaksi yang digunakan untuk analisis penjualan. |

Data inventaris mencakup atribut seperti SKU, merek, model, spesifikasi, kondisi, harga, dan stok. Data transaksi digunakan untuk mengidentifikasi informasi penjualan dan menghubungkannya dengan master inventaris melalui SKU.

### Data Dictionary: Deskripsi Kolom dan Tipe Data

Bagian ini menjelaskan nama kolom, tipe data, dan makna setiap atribut pada dataset sumber. Tipe data mengacu pada representasi data pada file CSV yang digunakan dalam proyek. Kolom identifier seperti `sku` dan `transaction_id` diperlakukan sebagai **String**, bukan angka, karena berfungsi sebagai kode identitas dan bukan nilai untuk perhitungan matematis.

#### A. `inventory.csv`

Satu baris merepresentasikan satu record produk/SKU pada master inventaris.

| No. | Nama Kolom | Tipe Data | Deskripsi |
|---:|---|---|---|
| 1 | `sku` | String | Kode unik untuk mengidentifikasi produk laptop pada master inventaris. |
| 2 | `brand` | String | Merek atau produsen laptop. |
| 3 | `model` | String | Nama model atau seri laptop. |
| 4 | `processor` | String | Informasi merek dan seri prosesor yang digunakan laptop. |
| 5 | `ram_gb` | Integer | Kapasitas RAM dalam satuan gigabyte (GB). |
| 6 | `storage_gb` | Integer | Kapasitas media penyimpanan dalam satuan gigabyte (GB). |
| 7 | `storage_type` | String | Jenis atau teknologi media penyimpanan, misalnya SSD atau NVMe SSD. |
| 8 | `gpu` | String | Informasi unit pemrosesan grafis atau kartu grafis laptop. |
| 9 | `screen_inches` | Float | Ukuran diagonal layar laptop dalam satuan inci. |
| 10 | `condition` | String | Kondisi fisik atau status kondisi produk, misalnya Used - Good. |
| 11 | `category` | String | Kategori produk laptop, misalnya Consumer atau Gaming. |
| 12 | `target_usage` | String | Segmen atau tujuan penggunaan laptop, misalnya Student atau Design. |
| 13 | `price` | Integer | Harga produk dalam Rupiah (IDR), disimpan sebagai nilai numerik tanpa simbol mata uang atau pemisah ribuan. |
| 14 | `stock` | Integer | Jumlah unit produk yang tersedia pada catatan inventaris. |
| 15 | `warranty` | String | Informasi masa atau ketentuan garansi produk. |
| 16 | `year` | Integer | Tahun yang dicatat sebagai tahun produk pada dataset. |
| 17 | `battery_health_pct` | Integer | Persentase kesehatan baterai, dengan satuan persen (%). |
| 18 | `description` | String | Deskripsi tekstual produk yang merangkum informasi laptop. |

#### B. `transactions.csv`

Satu baris merepresentasikan satu record transaksi/penjualan.

| No. | Nama Kolom | Tipe Data | Deskripsi |
|---:|---|---|---|
| 1 | `transaction_id` | String | Kode unik untuk mengidentifikasi setiap record transaksi. |
| 2 | `transaction_date` | Date (direpresentasikan sebagai String pada CSV) | Tanggal transaksi dengan format `YYYY-MM-DD`. |
| 3 | `sku` | String | Kode produk yang menjadi penghubung transaksi dengan master inventaris. |
| 4 | `brand` | String | Merek laptop yang tercatat pada transaksi. |
| 5 | `quantity_sold` | Integer | Jumlah unit produk yang tercatat terjual pada transaksi. |
| 6 | `unit_cost` | Integer | Biaya perolehan atau modal per unit dalam Rupiah (IDR). |
| 7 | `unit_selling_price` | Integer | Harga jual per unit dalam Rupiah (IDR). |
| 8 | `discount_pct` | Float | Persentase diskon yang diterapkan pada transaksi (%). |
| 9 | `payment_method` | String | Metode pembayaran yang digunakan pelanggan. |
| 10 | `sales_channel` | String | Kanal penjualan tempat transaksi dilakukan, misalnya Offline atau Instagram. |
| 11 | `customer_city` | String | Kota pelanggan yang tercatat pada transaksi. |
| 12 | `transaction_status` | String | Status transaksi, misalnya Completed atau Pending. |
| 13 | `salesperson` | String | Nama atau identitas petugas/penanggung jawab penjualan yang tercatat. |

**Catatan tipe data dan interpretasi:**

- `sku` dan `transaction_id` merupakan identifier. Keduanya harus dipertahankan sebagai String agar format kode tidak berubah dan tidak diperlakukan sebagai besaran numerik.
- `transaction_date` berisi tanggal dalam format `YYYY-MM-DD`. Ketika diproses dengan pandas, kolom ini dapat dikonversi menjadi tipe `datetime` menggunakan `pd.to_datetime()`.
- Kolom harga dan biaya (`price`, `unit_cost`, dan `unit_selling_price`) menggunakan nilai numerik dalam Rupiah (IDR). Jangan menyimpan simbol `Rp` atau pemisah ribuan di dalam nilai CSV.
- Kolom kapasitas (`ram_gb`, `storage_gb`), stok (`stock`), jumlah terjual (`quantity_sold`), tahun (`year`), dan kesehatan baterai (`battery_health_pct`) merupakan nilai numerik. Satuan atau maknanya mengikuti deskripsi masing-masing kolom.
- `screen_inches` dan `discount_pct` menggunakan tipe Float karena dapat memiliki nilai pecahan.
- Kolom bertipe String berisi kategori atau teks. Nilai kategorinya mengikuti isi dataset dan tidak boleh diasumsikan hanya terbatas pada contoh yang ditampilkan.
- Tipe data pada tabel ini menjelaskan tipe yang diharapkan untuk pertukaran data. Jika proses cleaning atau ekspor mengubah tipe kolom, perubahan tersebut perlu didokumentasikan dan diselaraskan dengan konsumen dataset.

---

### Asal dan karakteristik dataset

Dataset `inventory.csv` dan `transactions.csv` merupakan dataset inventaris dan transaksi tahun 2024 - Oktober 2026 yang disediakan untuk pengembangan dan pengujian proyek LaptopHub. Dataset ini bukan data operasional aktual dan tidak boleh diperlakukan sebagai representasi statistik seluruh bisnis retail laptop atau pasar laptop.

| Dataset | Ukuran awal | Jumlah kolom | Grain/unit observasi | Kegunaan |
|---|---:|---:|---|---|
| `inventory.csv` | 1.688 baris | 18 kolom | Satu baris merepresentasikan satu record produk/SKU pada master inventaris. | Analisis stok, harga, kondisi, spesifikasi, dan eksperimen prediksi harga. |
| `transactions.csv` | 2.310 baris | 13 kolom | Satu baris merepresentasikan satu record transaksi/penjualan. | Analisis unit terjual dan karakteristik transaksi. |

Kolom penting pada `inventory.csv` meliputi `sku`, `brand`, `model`, `processor`, `ram_gb`, `storage_gb`, `storage_type`, `gpu`, `screen_inches`, `condition`, `category`, `target_usage`, `price`, `stock`, dan `year`. Dataset memiliki 18 kolom; gunakan header pada file CSV aktual sebagai acuan untuk seluruh kolom, termasuk atribut tambahan.

Kolom pada `transactions.csv` meliputi `transaction_id`, `transaction_date`, `sku`, `brand`, `payment_method`, `sales_channel`, `customer_city`, `transaction_status`, `salesperson`, `unit_cost`, `unit_selling_price`, `quantity_sold`, dan `discount_pct`.

### Ringkasan hasil pemeriksaan kualitas data

| Pemeriksaan | Inventory | Transactions |
|---|---:|---:|
| Baris awal | 1.688 | 2.310 |
| Baris setelah cleaning | 1.574 | 2.310 |
| Missing values setelah cleaning | 0 | 270 |
| Duplikasi kunci setelah cleaning | 0 SKU | 0 `transaction_id` |

Integrasi transaksi dengan master inventaris melalui `sku` menghasilkan 2.264 record transaksi yang cocok dan 46 record yang tidak memiliki pasangan inventaris. Baris yang tidak cocok perlu tetap terlihat dalam audit kualitas data agar kehilangan relasi tidak tersembunyi.

**Catatan sumber:** dokumentasi proyek yang tersedia mengidentifikasi dataset inventaris dan transaksi dari tahun 2024 - Oktober 2026.

## Alur Pengerjaan

Secara garis besar, proses analisis dilakukan melalui tahapan berikut:

1. **Data loading** - memuat dataset inventaris dan transaksi.
2. **Data understanding** - memeriksa struktur, tipe data, ukuran data, dan karakteristik awal.
3. **Data cleaning dan wrangling** - menormalisasi teks dan merek, memeriksa nilai, menangani duplikasi, serta merapikan atribut.
4. **Data integration** - menyelaraskan informasi transaksi dengan master inventaris berdasarkan SKU.
5. **Exploratory Data Analysis** - menganalisis distribusi stok, harga, kondisi, spesifikasi, dan hubungan antarvariabel.
6. **Business analysis** - menyusun jawaban atas enam pertanyaan bisnis.
7. **Feature engineering dan Machine Learning** - menyiapkan fitur, membagi data, membangun pipeline, serta membandingkan model regresi.
8. **Validation dan reporting** - memeriksa hasil prediksi dan menyediakan artefak analisis untuk kebutuhan tim.

---

# Eksperimen Machine Learning

## 1. Definisi Masalah

Eksperimen Machine Learning dirancang sebagai **supervised learning dengan pendekatan regression**. Tujuannya adalah memperkirakan harga laptop (`price`) berdasarkan informasi merek, prosesor, kapasitas RAM, penyimpanan, GPU, ukuran layar, kondisi, kategori, target penggunaan, dan tahun.

Pemilihan pendekatan regresi didasarkan pada karakteristik target yang berupa nilai numerik kontinu, yaitu harga laptop dalam Rupiah.

Dua algoritma dibandingkan pada skema evaluasi yang sama:

- **Linear Regression** sebagai model regresi linear.
- **Random Forest Regression** sebagai model ensemble berbasis kumpulan decision tree.

Perbandingan ini digunakan untuk mengetahui model mana yang memberikan kesalahan prediksi lebih rendah dan nilai koefisien determinasi lebih tinggi pada data testing.

## 2. Fitur dan Target

Target prediksi:

| Jenis | Kolom |
|---|---|
| Target | `price` |

Fitur prediktor yang digunakan:

| Kelompok fitur | Kolom |
|---|---|
| Kategorikal | `brand`, `processor`, `storage_type`, `gpu`, `condition`, `category`, `target_usage` |
| Numerik | `ram_gb`, `storage_gb`, `screen_inches`, `year` |

Kolom `price` tidak dimasukkan ke dalam fitur prediktor karena merupakan target yang akan diprediksi. Kolom `sku`, `stock`, dan `description` juga tidak digunakan sebagai prediktor pada eksperimen ini.

Notebook menghasilkan **1.574 baris data modeling** setelah baris dengan target harga kosong dikeluarkan.

## 3. Pembagian Data Training dan Testing

Dataset dibagi menggunakan `train_test_split` dengan konfigurasi berikut:

| Parameter | Nilai |
|---|---:|
| Proporsi training | 80% |
| Proporsi testing | 20% |
| `random_state` | `42` |
| Jumlah data modeling | 1.574 |
| Jumlah data training | 1.259 |
| Jumlah data testing | 315 |

Penggunaan `random_state=42` membantu menjaga agar pembagian data dapat direproduksi ketika notebook dijalankan kembali dengan data dan lingkungan yang sama.

Kedua model menggunakan pembagian data training dan testing yang identik. Dengan demikian, perbedaan hasil evaluasi tidak berasal dari penggunaan sampel testing yang berbeda.

## 4. Preprocessing

Preprocessing diterapkan melalui `ColumnTransformer` dan `Pipeline` dari scikit-learn. Tujuannya adalah memastikan penanganan fitur numerik dan kategorikal dilakukan secara konsisten.

| Jenis fitur | Tahapan preprocessing |
|---|---|
| Numerik | Imputasi nilai kosong menggunakan median, kemudian StandardScaler. |
| Kategorikal | Imputasi nilai kosong menggunakan modus, kemudian One-Hot Encoding. |

Konfigurasi penting:

- `SimpleImputer(strategy="median")` untuk fitur numerik.
- `StandardScaler()` untuk standardisasi fitur numerik.
- `SimpleImputer(strategy="most_frequent")` untuk fitur kategorikal.
- `OneHotEncoder(handle_unknown="ignore")` untuk mengubah fitur kategorikal menjadi representasi numerik.
- `ColumnTransformer` untuk menerapkan transformasi sesuai kelompok fitur.
- `Pipeline` untuk menggabungkan preprocessing dan estimator dalam satu alur.

**Pencegahan data leakage:** pipeline di-fit menggunakan data training. Informasi statistik imputasi, parameter scaling, dan kategori One-Hot Encoding dipelajari dari data training, bukan dari keseluruhan dataset sebelum pembagian. Data testing hanya digunakan untuk evaluasi.

### 4.1 Pemeriksaan Keseimbangan Data

Eksperimen Machine Learning pada notebook ini menggunakan pendekatan **regresi** dengan target `price` berupa nilai numerik kontinu. Oleh karena itu, pemeriksaan keseimbangan jumlah data antarkelas (*class imbalance*) tidak diterapkan sebagaimana pada masalah klasifikasi, karena target yang digunakan bukan label kelas kategorikal.

Dengan demikian, teknik penyeimbangan kelas seperti SMOTE, oversampling, maupun undersampling tidak digunakan. Penerapan teknik tersebut tidak sesuai secara langsung dengan rancangan prediksi harga ini. Model dievaluasi menggunakan 315 data testing yang disisihkan, dengan metrik regresi MAE, RMSE, dan R².

## 5. Model yang Dibandingkan

### A. Linear Regression

Linear Regression digunakan sebagai model regresi linear yang mempelajari hubungan antara fitur prediktor dan target harga. Model ini menjadi pendekatan pembanding yang relatif sederhana dan mudah diinterpretasikan.

Konfigurasi pada notebook:

```python
LinearRegression()
```

### B. Random Forest Regression

Random Forest Regression merupakan model ensemble yang menggabungkan prediksi dari sejumlah decision tree. Model ini digunakan sebagai pembanding untuk mengevaluasi apakah pendekatan berbasis pohon dapat memberikan hasil yang lebih baik pada data yang sama.

Konfigurasi pada notebook:

```python
RandomForestRegressor(
    n_estimators=300,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)
```

Keterangan konfigurasi:

| Parameter | Nilai | Keterangan |
|---|---:|---|
| `n_estimators` | 300 | Jumlah decision tree yang digunakan. |
| `min_samples_leaf` | 2 | Jumlah minimum sampel pada setiap leaf. |
| `random_state` | 42 | Menjaga reproduktibilitas proses random. |
| `n_jobs` | -1 | Menggunakan seluruh core CPU yang tersedia. |

Kedua model menggunakan preprocessing yang sama dan dilatih menggunakan `X_train` serta `y_train` yang sama. Prediksi kemudian dilakukan pada `X_test`.

## 6. Metrik Evaluasi

Kinerja model dievaluasi menggunakan tiga metrik regresi: MAE, RMSE, dan R².

### Mean Absolute Error (MAE)

MAE mengukur rata-rata nilai absolut selisih antara harga aktual dan harga prediksi.

![MAE Formula](assets/mae.png)

- Satuan MAE mengikuti satuan target, yaitu Rupiah.
- Nilai yang lebih rendah menunjukkan rata-rata kesalahan absolut yang lebih kecil.
- MAE relatif mudah diterjemahkan ke dalam besaran kesalahan harga.

### Root Mean Squared Error (RMSE)

RMSE merupakan akar dari rata-rata kuadrat selisih antara nilai aktual dan prediksi.

![RMSE Formula](assets/rmse.png)

- Satuan RMSE juga Rupiah.
- Nilai yang lebih rendah menunjukkan kesalahan prediksi yang lebih kecil.
- Karena kesalahan dikuadratkan sebelum dirata-ratakan, RMSE memberikan penalti lebih besar terhadap kesalahan prediksi yang besar.

### Coefficient of Determination (R²)

R² mengukur proporsi variasi target yang dapat dijelaskan oleh model dibandingkan dengan baseline prediksi rata-rata target.

![R2 Formula](assets/r2.png)

- Nilai yang lebih tinggi umumnya menunjukkan kemampuan penjelasan model yang lebih baik.
- R² sebesar 1 menunjukkan prediksi sempurna pada data evaluasi.
- R² sebesar 0 menunjukkan performa setara dengan prediksi menggunakan rata-rata target pada data evaluasi.
- R² negatif dapat terjadi ketika model lebih buruk daripada baseline rata-rata.

**Arah interpretasi metrik:**

| Metrik | Kriteria lebih baik |
|---|---|
| MAE | Lebih rendah (↓) |
| RMSE | Lebih rendah (↓) |
| R² | Lebih tinggi (↑) |

## 7. Hasil Perbandingan Model

Hasil berikut merupakan keluaran evaluasi notebook pada **315 data testing**.

| Model | MAE (Rp) ↓ | RMSE (Rp) ↓ | R² ↑ |
|---|---:|---:|---:|
| **Linear Regression** | **265.186,14** | **327.509,96** | **0,8554** |
| Random Forest | 343.487,98 | 437.706,91 | 0,7417 |

> **Model dengan performa terbaik pada eksperimen ini: Linear Regression.**

### Ringkasan perbedaan performa

Dibandingkan Random Forest, Linear Regression menghasilkan:

| Indikator | Perbedaan hasil |
|---|---:|
| Penurunan MAE | Sekitar 22,79% |
| Penurunan RMSE | Sekitar 25,17% |
| Keunggulan R² | Sekitar 0,1137 atau 11,37 poin persentase |

Persentase penurunan MAE dan RMSE dihitung relatif terhadap nilai Random Forest. Keunggulan R² dihitung sebagai selisih nilai R² kedua model, bukan sebagai persentase peningkatan relatif.

## 8. Analisis dan Pemilihan Model Terbaik

Berdasarkan hasil pengujian, **Linear Regression dipilih sebagai model terbaik**. Keputusan ini didukung oleh konsistensi hasil pada ketiga metrik evaluasi.

### 8.1 Analisis MAE

Linear Regression memperoleh MAE sebesar **Rp265.186,14**, sedangkan Random Forest memperoleh MAE sebesar **Rp343.487,98**.

Artinya, pada data testing, rata-rata selisih absolut antara harga aktual dan harga prediksi Linear Regression lebih kecil. Selisih MAE kedua model sekitar Rp78.301,84.

Dengan demikian, berdasarkan MAE, Linear Regression memberikan estimasi harga yang lebih dekat terhadap nilai aktual secara rata-rata.

### 8.2 Analisis RMSE

Linear Regression memperoleh RMSE sebesar **Rp327.509,96**, sedangkan Random Forest memperoleh RMSE sebesar **Rp437.706,91**.

RMSE Linear Regression lebih rendah sekitar Rp110.196,95. Hasil ini menunjukkan bahwa setelah kesalahan prediksi diberi penalti kuadrat, Linear Regression tetap memberikan hasil yang lebih baik.

Hal ini penting karena kesalahan prediksi yang besar dapat memberikan dampak lebih signifikan ketika model digunakan untuk memperkirakan harga produk.

### 8.3 Analisis R²

Linear Regression memperoleh R² sebesar **0,8554**, sedangkan Random Forest memperoleh R² sebesar **0,7417**.

Pada data testing, Linear Regression mampu menjelaskan sekitar **85,54% variasi harga** berdasarkan fitur yang digunakan dalam model. Sementara itu, Random Forest menjelaskan sekitar **74,17% variasi harga**.

Selisih keduanya sekitar 0,1137 atau 11,37 poin persentase. Hasil ini menunjukkan bahwa Linear Regression memiliki kemampuan penjelasan variasi target yang lebih tinggi pada skema pengujian tersebut.

Perlu diperhatikan bahwa R² bukan persentase akurasi prediksi. Nilai 0,8554 tidak berarti bahwa 85,54% prediksi harga pasti benar.

### 8.4 Dasar Keputusan

| Pertimbangan | Linear Regression | Random Forest | Pemenang |
|---|---:|---:|---|
| MAE | Rp265.186,14 | Rp343.487,98 | Linear Regression |
| RMSE | Rp327.509,96 | Rp437.706,91 | Linear Regression |
| R² | 0,8554 | 0,7417 | Linear Regression |

Linear Regression unggul pada seluruh metrik yang digunakan. Oleh karena itu, pemilihannya bukan hanya didasarkan pada satu indikator, melainkan pada kesesuaian hasil secara menyeluruh: kesalahan absolut lebih rendah, kesalahan yang sensitif terhadap deviasi besar lebih rendah, dan nilai R² lebih tinggi.

Walaupun demikian, hasil ini tidak membuktikan bahwa Linear Regression selalu lebih baik daripada Random Forest untuk semua dataset. Kesimpulan hanya berlaku pada dataset, fitur, konfigurasi, dan pembagian data yang digunakan dalam eksperimen ini.

## 9. Validasi Hasil Prediksi

Notebook juga melakukan pemeriksaan terhadap hasil prediksi model terpilih. Pemeriksaan yang dilakukan meliputi:

| Pemeriksaan | Hasil |
|---|---|
| Jumlah data testing sama dengan jumlah prediksi | `True` |
| Seluruh prediksi bernilai hingga (*finite*) | `True` |
| Seluruh metrik evaluasi tersedia | `True` |
| Jumlah data testing | 315 |
| Jumlah prediksi | 315 |
| Jumlah prediksi finite | 315 |

Selain pemeriksaan tersebut, notebook menampilkan visualisasi **Actual vs Predicted Price** untuk model terpilih. Visualisasi ini membantu melihat kedekatan prediksi terhadap nilai aktual. Garis diagonal menjadi acuan ideal: semakin dekat titik-titik pada garis tersebut, semakin dekat nilai prediksi terhadap nilai aktual.

Validasi ini memastikan keluaran prediksi dan metrik tersedia serta dapat digunakan untuk analisis. Pemeriksaan tersebut tidak menggantikan evaluasi generalisasi seperti cross-validation atau pengujian pada data eksternal.

---

## Temuan Analisis Bisnis

Bagian ini merangkum hasil EDA yang tercatat pada notebook. 

| No. | Pertanyaan bisnis | Hasil pada dataset |
|---|---|---|
| 1 | Merek dengan total stok terbanyak | Lenovo - 284 unit. |
| 2 | Statistik harga laptop | Rata-rata Rp3.914.752 dan median Rp3.850.000. |
| 3 | Spesifikasi dengan unit penjualan terbanyak | Kombinasi yang tercatat pada notebook: Apple MacBook Air M1, prosesor Apple M2, RAM 8 GB, SSD 128 GB, GPU NVIDIA GeForce GTX 1650 - 7 unit. |
| 4 | Stok berdasarkan kondisi | Used - Good: 765 unit; Used - Fair: 404 unit; Used - Excellent: 326 unit; Refurbished: 200 unit. |
| 5 | Merek dengan total stok paling sedikit | Apple - 114 unit. |
| 6 | Hubungan kapasitas RAM dengan harga | Pearson: 0,477; Spearman: 0,426. |

Korelasi positif antara RAM dan harga menunjukkan kecenderungan hubungan searah pada dataset. Korelasi tidak membuktikan bahwa peningkatan RAM secara langsung menyebabkan kenaikan harga; faktor lain seperti merek, prosesor, penyimpanan, kondisi, dan tahun juga dapat berhubungan dengan harga.

## Kontrak Dataset dan Integrasi dengan Tim Full-stack / GenAI

Bagian ini mendefinisikan format pertukaran data yang perlu disepakati lintas tim. Dataset hasil pengolahan tidak menggantikan database aplikasi sebagai sumber data operasional terkini.

### 1. Artefak dataset dan peruntukannya

| Artefak | Format | Konsumen | Tujuan |
|---|---|---|---|
| `inventory_clean.csv` | CSV UTF-8 | Full-stack, GenAI | Master atribut produk hasil cleaning untuk analisis dan konteks produk. |
| `transactions_clean.csv` | CSV UTF-8 | Data Science, GenAI | Data transaksi yang telah dinormalisasi untuk konteks analitik. |
| `business_summary.csv` | CSV UTF-8 | Full-stack, GenAI | Ringkasan jawaban pertanyaan bisnis. |
| `business_recommendations.csv` | CSV UTF-8 | Full-stack, GenAI | Temuan dan rekomendasi berbasis hasil analisis. |
| `brand_stock_distribution.csv` | CSV UTF-8 | Full-stack, GenAI | Agregasi stok per merek. |
| `stock_by_condition.csv` | CSV UTF-8 | Full-stack, GenAI | Agregasi stok berdasarkan kondisi. |
| `price_descriptive_statistics.csv` | CSV UTF-8 | Full-stack, GenAI | Statistik deskriptif harga. |
| `most_sold_specifications.csv` | CSV UTF-8 | Full-stack, GenAI | Ringkasan kombinasi spesifikasi yang terjual. |
| `correlation_matrix.csv` | CSV UTF-8 | Data Science, GenAI | Konteks hubungan antarfitur numerik. |
| `data_quality_audit.csv` | CSV UTF-8 | Data Science, Full-stack | Hasil audit kualitas data. |
| `brand_model_audit.csv` | CSV UTF-8 | Data Science, Full-stack | Hasil pemeriksaan konsistensi merek dan model. |

Artefak yang digunakan oleh GenAI Service ditempatkan pada direktori `genai-service/data/` sesuai konfigurasi layanan. Nama file dan lokasi aktual harus dijaga konsisten antara proses ekspor Data Science dan `DataContextService`.

### 2. Aturan format dan tipe data

| Elemen | Kontrak yang disepakati |
|---|---|
| File | CSV dengan encoding UTF-8 dan header kolom pada baris pertama. |
| Delimiter | Koma (`,`), kecuali konfigurasi pembaca secara eksplisit menyatakan lain. |
| Nama kolom | Menggunakan nama kolom kanonis dalam `snake_case`, misalnya `ram_gb` dan `unit_selling_price`. |
| `sku` | Identifier produk untuk menghubungkan inventaris dan transaksi; diperlakukan sebagai string agar format identifier tidak berubah. |
| `transaction_id` | Identifier transaksi; diperlakukan sebagai string. |
| `price`, `unit_cost`, `unit_selling_price` | Nilai numerik dalam Rupiah (IDR), bukan teks berformat mata uang. |
| `stock`, `quantity_sold`, `ram_gb`, `storage_gb` | Nilai numerik; jumlah unit dan kapasitas harus mengikuti satuan pada nama kolom. |
| `transaction_date` | Tanggal transaksi; gunakan format tanggal yang konsisten dan terdokumentasi saat ekspor. |
| Nilai kosong | Jangan mengubah nilai kosong menjadi teks `"0"` atau `"None"` tanpa aturan bisnis. Pertahankan missing value dan dokumentasikan strategi penanganannya. |
| Relasi | Pemasangan transaksi ke inventaris dilakukan menggunakan `sku`; record yang tidak cocok dicatat dalam audit. |

### 3. Kebutuhan data untuk integrasi GenAI

GenAI dapat menggunakan dataset dan hasil agregasi sebagai **konteks analitik tambahan**, misalnya untuk menjawab pertanyaan mengenai distribusi stok, statistik harga, atau tren penjualan pada dataset demonstrasi. Untuk konteks produk, atribut yang relevan antara lain:

- Identitas: `sku`, `brand`, dan `model`.
- Spesifikasi: `processor`, `ram_gb`, `storage_gb`, `storage_type`, `gpu`, dan `screen_inches`.
- Informasi produk: `condition`, `category`, `target_usage`, dan `year`.
- Informasi komersial: `price` dan `stock`.

Untuk fitur generator deskripsi, request produk harus tetap mengikuti skema API GenAI yang didefinisikan pada layanan, bukan mengirim seluruh tabel transaksi. Contoh bentuk payload ringkas:

```json
{
  "product": {
    "brand": "Lenovo",
    "model": "ThinkPad E14 Gen 5",
    "processor": "Intel Core i5-1335U",
    "ram_gb": 16,
    "storage_gb": 512,
    "storage_type": "SSD NVMe",
    "gpu": "Intel Iris Xe Graphics",
    "screen_inches": 14,
    "condition": "Baru",
    "price": 12500000,
    "stock": 15
  },
  "provider": "openai",
  "language": "id",
  "tone": "professional"
}
```

Payload tersebut merupakan contoh kontrak request generator deskripsi. Nilai produk harus berasal dari record produk yang valid pada aplikasi, bukan dianggap sebagai data aktual hanya karena tercantum dalam contoh.

### 4. Pembagian sumber kebenaran data

- **Database aplikasi Full-stack (MariaDB/MySQL):** sumber kebenaran untuk katalog, harga, dan stok operasional terkini.
- **CSV hasil pengolahan Data Science:** snapshot untuk EDA, agregasi, eksperimen, dan konteks analitik GenAI.
- **Artefak model Machine Learning:** digunakan khusus untuk prediksi harga sesuai fitur dan preprocessing yang telah ditetapkan.
- **GenAI:** menggunakan input produk dan konteks yang disediakan layanan; output generatif merupakan draf/informasi bantu dan tetap perlu diverifikasi.

Sebelum integrasi atau pembaruan dataset, tim perlu menyepakati versi file, nama kolom, tipe data, satuan, aturan nilai kosong, waktu pembaruan, serta penanggung jawab ekspor. Perubahan skema harus dikomunikasikan kepada tim Full-stack dan GenAI agar parser dan layanan tidak mengalami ketidaksesuaian.

---

## Artefak Keluaran

Notebook menyiapkan sejumlah file hasil pengolahan dan analisis untuk mendukung integrasi dengan anggota tim Full-Stack dan Gen AI.

| File | Kegunaan |
|---|---|
| `inventory_clean.csv` | Master inventaris yang telah dibersihkan; sumber atribut produk. |
| `transactions_clean.csv` | Data transaksi yang telah dinormalisasi. |
| `brand_stock_distribution.csv` | Ringkasan total stok per merek. |
| `price_descriptive_statistics.csv` | Statistik deskriptif harga. |
| `most_sold_specifications.csv` | Ringkasan kombinasi spesifikasi dan unit terjual. |
| `stock_by_condition.csv` | Ringkasan jumlah stok berdasarkan kondisi. |
| `correlation_matrix.csv` | Matriks korelasi fitur numerik. |
| `business_summary.csv` | Ringkasan jawaban pertanyaan bisnis. |
| `business_recommendations.csv` | Temuan dan rekomendasi berbasis hasil analisis. |
| `model_comparison.csv` | Hasil perbandingan metrik model regresi. |
| `data_quality_audit.csv` | Ringkasan pemeriksaan kualitas data. |
| `brand_model_audit.csv` | Ringkasan validasi hubungan merek dan model. |

**Petunjuk integrasi:** file bersih dan hasil agregasi dapat digunakan sebagai sumber prototipe dashboard atau konteks analitik GenAI. `inventory_clean.csv` bukan pengganti database aplikasi untuk informasi stok terkini. Gunakan kontrak dataset pada bagian *Kontrak Dataset dan Integrasi dengan Tim Full-stack / GenAI* sebagai acuan nama file, format, tipe data, relasi SKU, dan aturan pembaruan.

## Dokumentasi Notebook Pengumpulan Data

Notebook analisis ini menggunakan `inventory.csv` dan `transactions.csv` sebagai input. Dokumentasi pengumpulan data perlu menyertakan informasi berikut pada notebook pengumpulan data atau README sumber dataset:

1. Nama dan versi dataset yang digunakan.
2. Asal dataset secara eksplisit (misalnya data internal atau sumber eksternal beserta URL dan tanggal akses).
3. Metode perolehan data dan rentang waktu/cakupan data, jika memang tersedia.
4. Jumlah baris dan kolom pada setiap file sebelum preprocessing.
5. Definisi unit observasi, primary key, dan kolom relasi (`sku`).
6. Lisensi atau izin penggunaan, jika dataset berasal dari pihak ketiga.
7. Batasan data, termasuk missing values, serta record transaksi yang tidak cocok.

## Cara Menjalankan Notebook

Notebook dirancang untuk dijalankan melalui Google Colab.

1. Buka notebook `Data_Analyst_For_LaptopHub.ipynb` di Google Colab.
2. Siapkan file `inventory.csv` dan `transactions.csv`.
3. Unggah kedua file ketika cell upload dijalankan.
4. Jalankan cell secara berurutan dari awal hingga akhir.
5. Periksa keluaran setiap tahapan, khususnya hasil cleaning, audit kualitas data, tabel perbandingan model, dan validasi prediksi.
6. Pastikan seluruh cell berhasil dijalankan agar artefak keluaran terbentuk.

### Dependensi utama

Notebook menggunakan pustaka Python berikut:

- `pandas`
- `numpy`
- `matplotlib`
- `seaborn`
- `scikit-learn`
- `google.colab` (untuk proses upload file pada Google Colab)

Notebook mengimpor modul scikit-learn untuk preprocessing, pipeline, pembagian data, algoritma regresi, dan metrik evaluasi.

## Batasan dan Pengembangan Lanjutan

### Batasan sumber dan karakteristik data

1. Dataset yang digunakan merupakan data transaksi dan inventaris dari tahun 2024 - Oktober 2026, sehingga hasil analisis tidak dapat digeneralisasi sebagai kondisi aktual bisnis atau pasar laptop.
2. Dataset inventaris merupakan snapshot; perubahan stok dan harga setelah dataset disiapkan tidak otomatis tercermin pada file CSV.
3. Sebanyak 270 nilai kosong masih tercatat pada dataset transaksi setelah cleaning. Pengguna analisis harus memperhatikan kolom yang memiliki nilai kosong sebelum menghitung agregasi atau membuat kesimpulan.
4. Terdapat 46 record transaksi yang tidak memiliki pasangan SKU pada master inventaris. Record tersebut tidak boleh diam-diam dianggap sebagai transaksi dengan spesifikasi produk yang diketahui.
5. Kualitas dan konsistensi hasil integrasi bergantung pada keseragaman identifier `sku`, format tanggal, satuan harga, serta definisi status transaksi.
6. Konteks CSV yang digunakan GenAI bersifat analitik dan dapat tertinggal dari database aplikasi. Pertanyaan tentang stok atau katalog terkini harus merujuk ke database aplikasi.


Hasil eksperimen perlu dipahami dengan memperhatikan beberapa batasan berikut:

1. **Satu skema train-test split.** Evaluasi menggunakan satu pembagian data 80:20 dengan `random_state=42`. Hasil dapat berubah apabila pembagian data berubah.
2. **Konfigurasi model terbatas.** Eksperimen membandingkan Linear Regression default dengan satu konfigurasi Random Forest. Belum dilakukan pencarian hyperparameter secara menyeluruh; dampak optimasi belum memiliki hasil kuantitatif.
3. **Belum menggunakan cross-validation.** Stabilitas performa model pada beberapa fold belum dievaluasi.
4. **Penyeimbangan kelas tidak diterapkan.** Target `price` merupakan nilai kontinu untuk regresi, sehingga teknik penyeimbangan kelas klasifikasi tidak digunakan.
5. **Interpretasi R² perlu tepat.** R² mengukur proporsi variasi target yang dapat dijelaskan model, bukan persentase prediksi yang benar.
6. **Evaluasi pada data eksternal belum dilakukan.** Pengujian pada data aktual yang berizin diperlukan sebelum model dipertimbangkan untuk penggunaan operasional.

Pengembangan berikutnya dapat mencakup:

- Melakukan K-Fold Cross-Validation untuk menilai kestabilan performa.
- Melakukan hyperparameter tuning pada Random Forest dan model regresi alternatif.
- Membandingkan model dengan baseline seperti `DummyRegressor`.
- Menganalisis residual dan distribusi kesalahan prediksi.
- Menguji model pada data aktual yang telah memperoleh izin penggunaan.
- Memantau performa model ketika data inventaris dan harga diperbarui.

## Kesimpulan

Notebook LaptopHub mengintegrasikan proses pengolahan data, analisis eksploratif, analisis bisnis, dan eksperimen Machine Learning untuk prediksi harga laptop. Pada eksperimen regresi, Linear Regression dan Random Forest Regression dibandingkan menggunakan data testing yang sama serta tiga metrik evaluasi, yaitu MAE, RMSE, dan R².

Hasil pengujian menunjukkan bahwa **Linear Regression merupakan model terbaik pada eksperimen ini**, dengan MAE sebesar **Rp265.186,14**, RMSE sebesar **Rp327.509,96**, dan R² sebesar **0,8554**. Model tersebut unggul dibandingkan Random Forest pada ketiga metrik yang digunakan.

Pemilihan Linear Regression didasarkan pada kesalahan prediksi yang lebih rendah dan nilai R² yang lebih tinggi pada data testing. Pengujian lebih lanjut menggunakan cross-validation dan data aktual yang berizin tetap diperlukan sebelum model digunakan untuk mendukung keputusan bisnis.

---

**Project:** LaptopHub - Smart Laptop Inventory and Business Intelligence Platform  
**Track:** Data Science Asah 2026  
**Notebook:** `Data_Analyst_For_LaptopHub.ipynb`  
**Task:** Data Understanding, Data Wrangling, Business Analysis, and Machine Learning
