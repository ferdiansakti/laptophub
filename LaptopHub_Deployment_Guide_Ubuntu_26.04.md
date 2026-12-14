# LAPTOPHUB

## Production Deployment Guide --- Ubuntu Server 26.04

**Stack:** React + Vite, Node.js + Express, FastAPI/Python ML & GenAI,
MariaDB, Nginx, PM2, systemd, and Let's Encrypt SSL.

**Project directory:** `/var/www/laptophub`\
**FastAPI directory:** `/var/www/laptophub/genai-service`\
**FastAPI systemd service:** `laptophub-genai.service`\
**Node.js PM2 process:** `laptophub-api`

> Panduan ini adalah baseline berdasarkan arsitektur dan konfigurasi
> LaptopHub yang telah dibahas. Sesuaikan nama folder frontend, entry
> point Node.js, port, route API, nama database, dan environment
> variable dengan source code aktual. Jangan menyalin contoh credential
> ke production.

## 1. Arsitektur production

``` text
Browser --HTTPS:443--> Nginx
                         |-- React + Vite (folder dist)
                         |-- /api/* --> Node.js + Express (PM2)
                                             |-- MariaDB
                                             |-- FastAPI 127.0.0.1:8000
                                                    |-- GenAI
                                                    |-- ML price prediction
```

Nginx menjadi pintu masuk publik. FastAPI dan MariaDB sebaiknya hanya
dapat diakses secara lokal, bukan langsung dari internet.

------------------------------------------------------------------------

# PHASE 1 --- Persiapan Ubuntu

## 2. Login dan update sistem

``` bash
ssh root@SERVER_IP
apt update && apt upgrade -y
apt install -y curl wget git unzip zip build-essential \
  software-properties-common ca-certificates gnupg lsb-release \
  ufw nano htop
```

Periksa versi OS dan atur zona waktu:

``` bash
lsb_release -a
timedatectl set-timezone Asia/Jakarta
timedatectl
```

## 3. Firewall

``` bash
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
ufw status
```

Buka port 80/443 juga pada firewall penyedia VM/cloud. Jangan membuka
port internal Node.js, FastAPI, atau MariaDB ke publik.

------------------------------------------------------------------------

# PHASE 2 --- MariaDB

## 4. Install dan aktifkan MariaDB

``` bash
apt install -y mariadb-server mariadb-client
systemctl enable --now mariadb
systemctl status mariadb
mysql_secure_installation
```

## 5. Buat database dan user

``` bash
mysql -u root -p
```

Jalankan SQL berikut dan ganti password contoh:

``` sql
CREATE DATABASE laptophub
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'laptophub_user'@'localhost'
  IDENTIFIED BY 'GANTI_PASSWORD_KUAT';

GRANT ALL PRIVILEGES ON laptophub.*
  TO 'laptophub_user'@'localhost';

FLUSH PRIVILEGES;
EXIT;
```

Sesuaikan nama database dan user dengan konfigurasi aplikasi.

------------------------------------------------------------------------

# PHASE 3 --- Node.js dan PM2

## 6. Install Node.js

Gunakan versi LTS yang kompatibel dengan project. Contoh Node.js 22:

``` bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
node -v
npm -v
```

## 7. Install PM2

``` bash
npm install -g pm2
pm2 -v
```

------------------------------------------------------------------------

# PHASE 4 --- Upload source code dan environment

## 8. Siapkan direktori project

``` bash
mkdir -p /var/www/laptophub
```

Upload source code melalui WinSCP menggunakan SFTP ke
`/var/www/laptophub/`. Contoh struktur (sesuaikan dengan project
aktual):

``` text
/var/www/laptophub/
├── client/                 # React + Vite (contoh nama folder)
├── server/                 # Node.js + Express
└── genai-service/          # FastAPI + Python
```

Pastikan semua file yang diperlukan ikut diunggah, termasuk model ML,
file konfigurasi, dan dependency manifest.

## 9. Konfigurasi environment

Cari contoh file environment:

``` bash
cd /var/www/laptophub
find . -name '.env.example'
```

Buat `.env` pada lokasi yang memang dibaca oleh masing-masing service.
Contoh backend Node.js:

``` env
PORT=3000
DB_HOST=127.0.0.1
DB_USER=laptophub_user
DB_PASSWORD=GANTI_PASSWORD_KUAT
DB_NAME=laptophub
GENAI_BASE_URL=http://127.0.0.1:8000
```

Contoh FastAPI:

``` env
SERVICE_API_KEY=GANTI_SECRET_KEY
```

Nama variabel di atas hanya contoh. Gunakan nama yang benar-benar dibaca
oleh source code. Pastikan API key antarservice cocok jika autentikasi
tersebut digunakan. Jangan commit `.env` ke repository publik.

Batasi permission file environment. Contoh, jika file Node berada di
lokasi tersebut:

``` bash
chmod 600 /var/www/laptophub/server/.env
```

Sesuaikan path dan kepemilikan dengan user service yang digunakan.

------------------------------------------------------------------------

# PHASE 5 --- FastAPI GenAI dan ML

## 10. Install Python dan buat virtual environment

``` bash
apt install -y python3 python3-pip python3-venv
cd /var/www/laptophub/genai-service
python3 -m venv .venv
source .venv/bin/activate
```

## 11. Install dependency Python

``` bash
pip install --upgrade pip
pip install -r requirements.txt
```

Pastikan file model ML dan semua dependency tersedia.

## 12. Uji FastAPI secara manual

``` bash
cd /var/www/laptophub/genai-service
./.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Dari terminal lain:

``` bash
curl -i http://127.0.0.1:8000/docs
```

Jika pengujian berhasil, hentikan proses manual dengan `Ctrl+C` sebelum
menjalankan service systemd agar tidak terjadi konflik port.

## 13. Buat systemd service

``` bash
nano /etc/systemd/system/laptophub-genai.service
```

Contoh isi:

``` ini
[Unit]
Description=LaptopHub GenAI FastAPI Service
After=network.target

[Service]
User=root
WorkingDirectory=/var/www/laptophub/genai-service
EnvironmentFile=-/var/www/laptophub/genai-service/.env
ExecStart=/var/www/laptophub/genai-service/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

`User=root` mencerminkan konfigurasi deployment yang pernah digunakan.
Untuk production yang lebih aman, gunakan dedicated service user dengan
akses minimum yang diperlukan.

Aktifkan dan periksa service:

``` bash
systemctl daemon-reload
systemctl enable --now laptophub-genai.service
systemctl status laptophub-genai.service
journalctl -u laptophub-genai.service -n 50 --no-pager
```

Uji endpoint lokal:

``` bash
curl -i http://127.0.0.1:8000/docs
```

------------------------------------------------------------------------

# PHASE 6 --- Node.js backend

## 14. Install dependency backend

``` bash
cd /var/www/laptophub/server
npm install
```

Pastikan `.env`, koneksi database, dan port backend sudah sesuai.

## 15. Jalankan backend dengan PM2

Contoh jika entry point adalah `index.js`:

``` bash
pm2 start index.js --name laptophub-api
pm2 list
pm2 logs laptophub-api --lines 50
```

Simpan proses dan aktifkan startup otomatis:

``` bash
pm2 save
pm2 startup
```

Jalankan perintah tambahan yang dicetak oleh `pm2 startup`, lalu:

``` bash
pm2 save
```

Uji backend dari server. Sesuaikan port/endpoint aktual:

``` bash
curl -i http://127.0.0.1:3000
```

------------------------------------------------------------------------

# PHASE 7 --- Build frontend React + Vite

## 16. Install dependency frontend

Contoh jika frontend berada di folder `client`:

``` bash
cd /var/www/laptophub/client
npm install
```

Pastikan URL API frontend mengarah ke domain production atau path API
yang digunakan. Contoh:

``` env
VITE_API_URL=https://DOMAIN/api
```

Nama environment variable harus mengikuti implementasi frontend. Jangan
menggunakan `localhost` sebagai URL API browser production.

## 17. Build frontend

``` bash
npm run build
ls -lah dist/
```

Pastikan `dist/index.html` dan asset hasil build tersedia. Jika folder
frontend bukan `client`, sesuaikan path.

------------------------------------------------------------------------

# PHASE 8 --- Nginx reverse proxy

## 18. Install Nginx

``` bash
apt install -y nginx
systemctl enable --now nginx
```

## 19. Buat virtual host

``` bash
nano /etc/nginx/sites-available/laptophub
```

Contoh konfigurasi HTTP:

``` nginx
server {
    listen 80;
    server_name DOMAIN www.DOMAIN;

    root /var/www/laptophub/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Ganti `DOMAIN`, sesuaikan direktori `root`, port backend, dan aturan
path API. Pastikan perilaku `proxy_pass` mempertahankan path yang
diharapkan backend; contoh di atas meneruskan URI `/api/...` ke backend.
Jangan mengekspos FastAPI port 8000 melalui Nginx kecuali memang
dibutuhkan.

Aktifkan site:

``` bash
ln -s /etc/nginx/sites-available/laptophub /etc/nginx/sites-enabled/
```

Jika default site tidak digunakan:

``` bash
rm -f /etc/nginx/sites-enabled/default
```

Validasi dan reload:

``` bash
nginx -t
systemctl reload nginx
```

------------------------------------------------------------------------

# PHASE 9 --- Domain dan DNS

## 20. Arahkan domain ke server

Pada DNS provider, buat record berikut:

  Type   Name   Value
  ------ ------ -----------
  A      @      IP_SERVER
  A      www    IP_SERVER

Jika menggunakan Cloudflare dan Certbot dengan HTTP-01, gunakan DNS-only
saat penerbitan sertifikat agar validasi dapat mencapai Nginx secara
langsung. Setelah SSL aktif, konfigurasi proxy Cloudflare dapat
disesuaikan.

Periksa DNS:

``` bash
dig +short DOMAIN
```

Pastikan hasilnya sesuai IP publik server. Pastikan firewall provider
juga mengizinkan TCP 80 dan 443.

------------------------------------------------------------------------

# PHASE 10 --- SSL Let's Encrypt

## 21. Install Certbot

``` bash
apt install -y certbot python3-certbot-nginx
```

## 22. Terbitkan sertifikat SSL

``` bash
certbot --nginx -d DOMAIN -d www.DOMAIN
```

Masukkan email dan ikuti instruksi Certbot. Pilih redirect HTTP ke HTTPS
jika ditawarkan.

## 23. Verifikasi SSL dan renewal

Buka `https://DOMAIN`, lalu uji renewal:

``` bash
certbot renew --dry-run
systemctl status certbot.timer
```

------------------------------------------------------------------------

# PHASE 11 --- Validasi production

## 24. Periksa seluruh service

``` bash
systemctl status nginx
systemctl status mariadb
systemctl status laptophub-genai.service
pm2 list
```

## 25. Uji komunikasi Node.js ke FastAPI

``` bash
curl -i http://127.0.0.1:8000/docs
```

Jika health endpoint tersedia:

``` bash
curl -i http://127.0.0.1:8000/api/v1/health
```

Periksa konfigurasi backend:

``` bash
grep -n 'GENAI_BASE_URL' /var/www/laptophub/server/.env
```

Nilai internal yang digunakan pada deployment LaptopHub:

``` env
GENAI_BASE_URL=http://127.0.0.1:8000
```

## 26. Uji fitur aplikasi

1.  Buka domain menggunakan HTTPS.
2.  Uji login dan logout.
3.  Uji hak akses administrator dan teknisi.
4.  Uji dashboard.
5.  Uji manajemen produk dan inventory.
6.  Uji koneksi database.
7.  Uji prediksi harga ML dengan spesifikasi lengkap.
8.  Uji prediksi harga ML dengan beberapa atribut kosong.
9.  Uji chatbot dan GenAI.
10. Uji generate deskripsi produk.
11. Uji WhatsApp floating button.
12. Uji tampilan desktop dan mobile.

## 27. Monitoring log

Node.js:

``` bash
pm2 logs laptophub-api --lines 100
```

FastAPI:

``` bash
journalctl -u laptophub-genai.service -f
```

Nginx:

``` bash
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

MariaDB:

``` bash
journalctl -u mariadb -n 50 --no-pager
```

------------------------------------------------------------------------

# PHASE 12 --- Update dan maintenance

## 28. Update frontend

Setelah upload source frontend terbaru:

``` bash
cd /var/www/laptophub/client
npm install
npm run build
```

Jika Nginx menyajikan file statis dari `dist`, restart PM2 tidak
diperlukan untuk perubahan frontend. Reload Nginx umumnya juga tidak
diperlukan jika konfigurasi Nginx tidak berubah. Lakukan hard refresh
browser (`Ctrl+Shift+R`).

## 29. Update Node.js backend

``` bash
cd /var/www/laptophub/server
npm install
pm2 restart laptophub-api --update-env
```

## 30. Update FastAPI

Setelah mengunggah file Python terbaru:

``` bash
cd /var/www/laptophub/genai-service
source .venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart laptophub-genai.service
```

Periksa:

``` bash
sudo systemctl status laptophub-genai.service
```

**Penting:** Upload melalui WinSCP tidak otomatis memperbarui kode
Python yang sudah dimuat proses Uvicorn. Setiap perubahan FastAPI harus
diikuti restart service systemd yang benar.

## 31. Verifikasi schema FastAPI setelah update

Pernah terjadi kasus FastAPI production masih memakai schema lama
walaupun file Python terbaru sudah diunggah. Karena itu, periksa OpenAPI
setelah restart:

``` bash
curl -s http://127.0.0.1:8000/openapi.json \
  -o /tmp/laptophub-openapi.json
```

``` bash
python3 - <<'PY'
import json

with open('/tmp/laptophub-openapi.json') as f:
    data = json.load(f)

schema = data['components']['schemas']['PredictionRequest']
print('Required fields:', schema.get('required', []))

for field, value in schema['properties'].items():
    print(field, value)
PY
```

Untuk field yang memang boleh kosong, pastikan schema mendukung `null`
dan field tersebut tidak tercantum sebagai required. Nullable pada
schema saja belum menjamin model dapat memproses missing value;
preprocessing ML juga harus menangani nilai kosong dengan benar.

------------------------------------------------------------------------

# PHASE 13 --- Backup dan keamanan

## 32. Backup database

Contoh backup manual:

``` bash
mysqldump -u laptophub_user -p laptophub \
  > /root/laptophub-backup.sql
```

Simpan backup ke lokasi terpisah dan buat jadwal backup otomatis. Uji
proses restore secara berkala.

## 33. Komponen yang perlu di-backup

-   Source code aplikasi.
-   File environment dan secret (disimpan secara aman).
-   Model ML.
-   Database.
-   Konfigurasi Nginx.
-   File systemd service.

Jangan menyimpan satu-satunya backup di server yang sama dengan
aplikasi.

## 34. Production security checklist

-   Gunakan SSH key dan batasi akses SSH.
-   Hindari penggunaan root untuk operasi aplikasi sehari-hari.
-   Batasi port database dan FastAPI hanya untuk akses internal.
-   Jangan commit `.env` ke repository.
-   Gunakan password database yang kuat.
-   Pastikan API key tidak terekspos di frontend.
-   Aktifkan pembaruan keamanan Ubuntu.
-   Backup berkala dan uji restore.
-   Monitor CPU, RAM, disk, dan log aplikasi.

------------------------------------------------------------------------

# Command reference

  Kebutuhan          Perintah
  ------------------ ---------------------------------------------
  Restart Node.js    `pm2 restart laptophub-api --update-env`
  Restart FastAPI    `systemctl restart laptophub-genai.service`
  Reload Nginx       `systemctl reload nginx`
  Status PM2         `pm2 list`
  Log Node.js        `pm2 logs laptophub-api`
  Log FastAPI        `journalctl -u laptophub-genai.service -f`
  Status Nginx       `systemctl status nginx`
  Validasi Nginx     `nginx -t`
  Tes SSL renewal    `certbot renew --dry-run`
  Periksa port       `ss -tulpn`
  Periksa firewall   `ufw status`

# Deployment checklist

-   [ ] Ubuntu diperbarui dan firewall dikonfigurasi.
-   [ ] MariaDB terpasang dan database dibuat.
-   [ ] Node.js dan PM2 terpasang.
-   [ ] Source code LaptopHub diunggah melalui WinSCP.
-   [ ] Environment variables dikonfigurasi.
-   [ ] FastAPI berjalan sebagai systemd service.
-   [ ] Node.js berjalan melalui PM2.
-   [ ] Frontend React berhasil di-build.
-   [ ] Nginx berhasil dikonfigurasi.
-   [ ] DNS domain mengarah ke IP server.
-   [ ] SSL Let's Encrypt aktif.
-   [ ] HTTPS dan redirect HTTP berfungsi.
-   [ ] Chatbot dan prediksi ML berhasil diuji.
-   [ ] Generate description berhasil diuji.
-   [ ] Backup dan monitoring dikonfigurasi.

# Lessons learned from LaptopHub deployment

1.  **Frontend, Node.js, dan FastAPI mempunyai mekanisme deployment
    berbeda.** Build frontend tidak sama dengan restart backend Node.js,
    dan restart PM2 tidak sama dengan restart FastAPI.
2.  **Selalu verifikasi kode yang sedang berjalan.** Jangan hanya
    mengandalkan keberhasilan upload WinSCP. Schema production pernah
    terbukti masih lama melalui `openapi.json`, meskipun file Python
    terbaru sudah tersedia di server.
3.  **Lakukan pengujian integrasi setelah deployment.** Uji prediksi
    dengan atribut lengkap dan tidak lengkap. HTTP 200 saja belum
    menjamin model menghasilkan prediksi yang valid.

Dokumen ini merupakan baseline operasional. Validasi seluruh path, port,
route, nama service, dan environment variable terhadap source code yang
benar-benar digunakan sebelum menjalankan perintah di production. '''
with open('/tmp/laptophub_deploy.md', 'r', encoding='utf-8') as f: pass
\# Convert the prepared Markdown through pypandoc as required for a
standalone Markdown artifact. source = open('/tmp/laptophub_deploy.md',
'r', encoding='utf-8').read() out =
'/mnt/data/LaptopHub_Deployment_Guide_Ubuntu_26.04.md'
pypandoc.convert_text(source, to='markdown', format='md',
outputfile=out, extra_args=\['--standalone'\]) print(out) PY python3 -
\<\<'PY' import pypandoc source = open('/tmp/laptophub_deploy.md', 'r',
encoding='utf-8').read() out =
'/mnt/data/LaptopHub_Deployment_Guide_Ubuntu_26.04.md'
pypandoc.convert_text(source, to='markdown', format='md',
outputfile=out, extra_args=\['--standalone'\]) print(out) PY ls -lh
/mnt/data/LaptopHub_Deployment_Guide_Ubuntu_26.04.md
