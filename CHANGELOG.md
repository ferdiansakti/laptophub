# Changelog

Seluruh perubahan penting pada project LaptopHub dicatat dalam dokumen ini.

## [2026-12-14] - Pembaruan Terbaru

### Added
- **WhatsApp Integration:** Menambahkan tombol WhatsApp mengambang pada halaman Beranda untuk mempermudah pelanggan menghubungi penjual.
- **User Access Management:** Menambahkan fitur perubahan password mandiri bagi pengguna dengan role Teknisi maupun Administrator.
- **User Account Management:** Menyempurnakan pengelolaan akun, meliputi penambahan akun, perubahan role, penggantian password, dan penghapusan akun sesuai hak akses.

### Changed
- **Prediction Enhancement:** Menyempurnakan validasi dan pemrosesan prediksi harga agar chatbot tetap dapat bekerja ketika spesifikasi laptop yang diberikan pengguna belum lengkap.
- **User Access Management:** Membatasi akses Dashboard berdasarkan status login sehingga Dashboard hanya tersedia bagi pengguna yang telah terautentikasi.
- **Responsive UI Enhancement:** Memperbaiki navigasi dan tampilan menu agar lebih optimal pada perangkat desktop maupun mobile.

### Security
- **Administrator Security:** Memperkuat perlindungan akun Administrator utama agar Administrator tambahan tidak dapat mengubah role, mengganti password, maupun menghapus akun Administrator utama.
- **User Account Management:** Menyesuaikan tindakan pengelolaan akun berdasarkan hak akses masing-masing role.

### Fixed / Improved
- **Backend Service Improvement:** Memperbaiki sinkronisasi dan mekanisme pemuatan ulang layanan backend agar pembaruan API dapat diterapkan dengan benar pada layanan yang sedang berjalan.

---
