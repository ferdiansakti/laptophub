# Kontrak integrasi LaptopHub

## GenAI service
- Base URL lokal: `http://127.0.0.1:8000`
- Health: `GET /api/v1/health`
- Generate: `POST /api/v1/generate-description`
- Header internal: `X-GenAI-Key: <GENAI_SERVICE_API_KEY>`

## Request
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

## Express proxy (backend LaptopHub)
Tambahkan variabel berikut ke `.env` Express:
```env
GENAI_BASE_URL=http://127.0.0.1:8000
GENAI_SERVICE_API_KEY=change-this-shared-secret
```

Tambahkan route di `server/index.js` setelah middleware `auth` dan `requireAdmin` tersedia:
```javascript
app.post('/api/v1/ai/generate-description', auth, requireAdmin, asyncHandler(async (req, res) => {
  const { default: axios } = await import('axios');
  const response = await axios.post(
    `${process.env.GENAI_BASE_URL}/api/v1/generate-description`,
    req.body,
    {
      timeout: 40000,
      headers: { 'X-GenAI-Key': process.env.GENAI_SERVICE_API_KEY }
    }
  );
  res.json(response.data);
}));
```

Penting:
- Frontend hanya memanggil Express, bukan FastAPI secara langsung.
- Jangan mengirim API key provider ke browser.
- Pastikan `GENAI_SERVICE_API_KEY` sama pada kedua service.
- Jangan menaruh endpoint internal FastAPI di frontend.
- Error timeout/5xx dari GenAI harus ditangani middleware Express dan ditampilkan dengan pesan yang ramah.

## Frontend
Dari form produk Admin, kirim spesifikasi lengkap ke:
`POST /api/v1/ai/generate-description`

Setelah menerima `response.data.data.description`, isi field deskripsi form. Jangan otomatis menyimpan produk; Admin harus meninjau dan menekan tombol Simpan.

## Response
```json
{
  "success": true,
  "data": {
    "title": "Lenovo ThinkPad T14 Gen 2",
    "description": "...",
    "highlights": ["RAM 16GB", "SSD 512GB"],
    "target_users": ["Pekerja kantoran"],
    "data_context": ["Konteks Data Science digunakan sebagai referensi tambahan."],
    "provider": "openai",
    "model": "gpt-4o-mini",
    "warning": []
  }
}
```
