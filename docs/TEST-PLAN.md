# LaptopHub test plan

## Authentication and role authorization

1. Register a new user with valid details; verify a `users` row exists with `role=teknisi` and a bcrypt password hash.
2. Attempt to submit `role=admin` in the public registration payload; verify the created account remains `teknisi`.
3. Log in with the registered account; verify JWT and `/api/v1/auth/me` return the current database role.
4. As Teknisi, attempt `POST`, `PUT`, and `DELETE /api/v1/products`; verify HTTP 403 and no database change.
5. As Admin, open Pengguna & Role and promote a test user to Admin; verify new role applies on the next protected request.
6. Verify an Admin cannot demote their own account and the last Admin cannot be demoted.
7. Verify duplicate email registration returns HTTP 409 and invalid fields return HTTP 400.

## Product and image management

1. As Admin, create a product with valid data; verify persistence in `products`.
2. Upload a JPG, PNG, and WebP image under 5 MB; verify binary data and MIME type are stored in `product_images`.
3. Open `/api/v1/products/:id/image`; verify the browser displays the uploaded image.
4. Attempt an unsupported MIME type and a file larger than 5 MB; verify a clear error and no invalid image row.
5. As Teknisi, attempt image upload/delete; verify HTTP 403.
6. Delete a product and verify its image row is removed by the foreign key cascade.

## Frontend, API, AI and persistence

1. Verify frontend runs on Vite and uses Axios requests to the Express API.
2. Verify public catalog and analytics render from MariaDB, including the empty database state.
3. Verify loading, success, validation, network, and server errors are understandable.
4. Verify AI provider calls originate only from the backend and API keys are absent from frontend bundles.
5. Verify AI request/response history is stored in `ai_history`.
6. Restart the backend and verify products, users, and images remain available.
7. Run `npm run build`; test on desktop and mobile browsers; complete UAT before public release.


## User-facing error handling and notifications

1. Stop the GenAI service, request a product description, and verify a browser error dialog appears with a clear explanation and a dismiss action.
2. Repeat the test from the inline product editor using **Generate with AI**; verify the failure is visible without losing the product form data.
3. Stop or make the analytics endpoint unavailable; verify the application displays a browser error dialog explaining that inventory or analytics data could not be loaded.
4. Make the AI Assistant endpoint unavailable; verify the chat shows the failed response and a browser error dialog is displayed.
5. Simulate an API network failure and HTTP 4xx/5xx responses; verify the user receives an understandable message rather than a raw stack trace.
6. Verify successful operations continue to show success notifications and loading indicators remain visible while requests are in progress.


## Pengujian registrasi akun teknisi

| Skenario | Langkah | Hasil yang diharapkan |
|---|---|---|
| Password kosong | Buka registrasi teknisi tanpa mengisi password | Form meminta password dan menampilkan ketentuan minimal 8 karakter. |
| Password 1–7 karakter | Ketik password kurang dari 8 karakter | Keterangan langsung tampil: password masih kurang N karakter dan minimal 8 karakter; form tidak dapat dikirim. |
| Password tepat 8 karakter | Masukkan password 8 karakter dan konfirmasi yang sama | Validasi panjang lolos dan registrasi dapat diproses. |
| Konfirmasi berbeda | Masukkan konfirmasi yang tidak sama | Registrasi ditolak dengan pesan konfirmasi kata sandi tidak sama. |
| Registrasi berhasil | Kirim nama, email valid, password valid, dan konfirmasi yang sama | Akun dibuat dengan role Teknisi; dialog keberhasilan tampil; email terisi pada halaman login. |
| Password pendek melalui API | Kirim request registrasi dengan password di bawah 8 karakter | Backend menolak request dengan HTTP 400 dan pesan validasi yang jelas. |
| Admin membuat teknisi | Masukkan password awal di bawah 8 karakter | Petunjuk panjang password tampil dan browser mencegah pengiriman form. |
