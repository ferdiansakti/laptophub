# Architecture and data contract

```text
Browser (React + Vite + Axios + Bootstrap/CSS)
  ├── Public landing/catalog ── GET /api/v1/products, /api/v1/analytics
  └── Authenticated workspace ── JWT Bearer token
           │ HTTP networking calls
           ▼
Express REST API (/api/v1)
  ├── Zod schema validation
  ├── Auth service (bcrypt + JWT + database-backed role check)
  ├── RBAC middleware (Admin / Teknisi)
  ├── Product CRUD + analytics SQL aggregates
  ├── Multer image upload (JPG/PNG/WebP, max 5 MB)
  └── AI service (provider API, optional) + AI history persistence
           │
           ▼
MariaDB/MySQL
  ├── users (role: admin / teknisi)
  ├── products
  ├── product_images (LONGBLOB)
  └── ai_history

Python Data Science pipeline (CSV input) ──> cleaned CSV, EDA, insights, data dictionary
```

## Data ownership and contracts

- `products` is the shared source of truth for catalog, analytics, and AI context.
- `product_images` stores uploaded binary images and MIME metadata in MariaDB; the browser receives them through `GET /api/v1/products/:id/image`.
- Public registration always creates a `teknisi`. Role values submitted by a browser are ignored. Only an authenticated Admin can assign `admin` or `teknisi`.
- Protected requests resolve the user's current role from the database, so a role change takes effect without waiting for an old JWT to expire.
- Only Admin can create, update, delete products, or upload/delete product images. Teknisi access is read-only for inventory.
- `sku` must be unique. `condition` is `Baru` or `Bekas`; `price` and `stock` must be nonnegative.
- API responses are JSON except the image endpoint. Errors return `{ error, details? }`.
- AI provider calls occur only in the backend. AI history is stored in `ai_history`.
- Analytics uses the current product snapshot, not transaction history. `price × stock` is an indicative inventory value only.
