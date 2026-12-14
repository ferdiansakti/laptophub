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

**Catatan:** nama kolom dan ketersediaan atribut mengikuti file dataset yang digunakan pada notebook. Pastikan file yang diunggah memiliki struktur yang sesuai sebelum menjalankan seluruh cell.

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

**Petunjuk integrasi:** file bersih dan hasil agregasi dapat digunakan sebagai sumber prototipe dashboard atau diimpor ke database. Anggota Gen AI dapat menggunakan `inventory_clean.csv` sebagai konteks atribut produk yang tersedia. Pastikan skema dan versi file disepakati sebelum integrasi.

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
