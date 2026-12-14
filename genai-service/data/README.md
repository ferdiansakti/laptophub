# Data Science artifacts

Folder ini berisi 12 CSV hasil ekspor notebook Data Science LaptopHub yang diberikan pengguna. File dibaca langsung oleh `DataContextService`.

- `inventory_clean.csv`: master inventaris bersih (1.574 baris).
- `transactions_clean.csv`: transaksi bersih (2.310 baris).
- `business_summary.csv` dan `business_recommendations.csv`: ringkasan dan rekomendasi bisnis.
- `brand_stock_distribution.csv`, `stock_by_condition.csv`, `most_sold_specifications.csv`: konteks stok dan spesifikasi terjual.
- `price_descriptive_statistics.csv`, `correlation_matrix.csv`, `model_comparison.csv`: statistik dan evaluasi analitik.
- `data_quality_audit.csv`, `brand_model_audit.csv`: audit kualitas data.

GenAI menggunakan inventaris untuk pencocokan produk dan ringkasan/rekomendasi serta distribusi stok sebagai konteks. Artefak evaluasi model dan transaksi disimpan sebagai bagian dari paket DS, tetapi tidak otomatis dipakai untuk membuat klaim pada deskripsi produk.

Perbedaan label kondisi (`Used - Good`, `Used - Fair`, dan lainnya pada dataset) dengan enum aplikasi (`Baru`/`Bekas`) tidak diubah pada file sumber. Pencocokan konteks produk menggunakan merek dan model, bukan memaksakan penyamaan label kondisi.
