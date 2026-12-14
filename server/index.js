import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { z } from 'zod';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { initializeDatabase } from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-this-secret-before-deploying';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true }));
app.use(express.json({ limit: '1mb' }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_req,file,cb) => cb(null, ['image/jpeg','image/png','image/webp'].includes(file.mimetype)) });

const productSchema = z.object({
  sku: z.string().trim().min(2).max(40), brand: z.string().trim().min(1).max(80), model: z.string().trim().min(1).max(120),
  processor: z.string().trim().min(1).max(120), ram_gb: z.coerce.number().int().min(1).max(256), storage_gb: z.coerce.number().int().min(1).max(8192),
  storage_type: z.string().trim().min(1).max(20), gpu: z.string().trim().min(1).max(120), screen_inches: z.coerce.number().min(8).max(25),
  condition: z.enum(['Baru','Bekas']), price: z.coerce.number().int().min(0).max(1000000000), stock: z.coerce.number().int().min(0).max(100000),
  description: z.string().max(3000).optional().default(''), image_url: z.string().max(1000).optional().default('')
});
const asyncHandler = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
function auth(req,res,next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Silakan login untuk mengakses fitur ini.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    db.execute('SELECT id,name,email,role FROM users WHERE id=? LIMIT 1',[payload.id])
      .then(([rows])=>{
        if(!rows.length)return res.status(401).json({error:'Akun tidak ditemukan atau sudah dinonaktifkan.'});
        req.user={id:rows[0].id,email:rows[0].email,name:rows[0].name,role:rows[0].role}; next();
      }).catch(next);
  } catch { return res.status(401).json({ error: 'Sesi login tidak valid atau telah berakhir. Silakan login kembali.' }); }
}
// Autentikasi opsional: endpoint publik tetap dapat digunakan tanpa token.
function optionalAuth(req,res,next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    db.execute('SELECT id,name,email,role FROM users WHERE id=? LIMIT 1',[payload.id])
      .then(([rows])=>{
        if(!rows.length)return res.status(401).json({error:'Akun tidak ditemukan atau sudah dinonaktifkan.'});
        req.user={id:rows[0].id,email:rows[0].email,name:rows[0].name,role:rows[0].role};
        next();
      }).catch(next);
  } catch {
    return res.status(401).json({error:'Sesi login tidak valid atau telah berakhir.'});
  }
}
function requireAdmin(req,res,next) { if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Akses ditolak. Fitur ini hanya dapat digunakan oleh administrator.' }); next(); }
// Identitas administrator utama ditetapkan melalui PRIMARY_ADMIN_EMAIL (fallback: ADMIN_EMAIL).
// Admin lain tidak boleh mereset password atau menghapus akun administrator utama.
const PRIMARY_ADMIN_EMAIL = String(process.env.PRIMARY_ADMIN_EMAIL || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const isPrimaryAdmin = account => Boolean(PRIMARY_ADMIN_EMAIL) && String(account?.email || '').trim().toLowerCase() === PRIMARY_ADMIN_EMAIL;
function safeProduct(p) { return { ...p, price: Number(p.price), screen_inches: Number(p.screen_inches), available: Number(p.stock) > 0 }; }
function productFilters(query) {
  const clauses = []; const params = [];
  if (query.search) { const search = `%${String(query.search).slice(0,100)}%`; clauses.push('(brand LIKE ? OR model LIKE ? OR processor LIKE ? OR sku LIKE ?)'); params.push(search,search,search,search); }
  if (query.brand && query.brand !== 'Semua') { clauses.push('brand = ?'); params.push(String(query.brand).slice(0,80)); }
  if (query.condition && query.condition !== 'Semua') { clauses.push('`condition` = ?'); params.push(query.condition); }
  if (query.stock === 'available') clauses.push('stock > 0');
  if (query.stock === 'empty') clauses.push('stock = 0');
  return { where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
}
const getProduct = async id => {
  const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0];
};

app.get('/api/health', asyncHandler(async (_req,res) => {
  await db.query('SELECT 1');
  res.json({ status:'ok', app:'LaptopHub', database:'connected', timestamp:new Date().toISOString() });
}));

app.post('/api/v1/auth/register', asyncHandler(async (req,res) => {
  const schema = z.object({ name:z.string().trim().min(2).max(120), email:z.string().trim().email().max(190), password:z.string().min(10).max(128), confirmPassword:z.string().min(10).max(128) }).refine(v=>v.password===v.confirmPassword,{path:['confirmPassword'],message:'Konfirmasi kata sandi tidak sama.'});
  const parsed=schema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Data registrasi belum valid.',details:parsed.error.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
  const {name,email,password}=parsed.data;
  try {
    const [result]=await db.execute('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)',[name,email.toLowerCase(),await bcrypt.hash(password,12),'teknisi']);
    res.status(201).json({message:'Registrasi berhasil. Akun teknisi dapat digunakan untuk login.',user:{id:result.insertId,name,email:email.toLowerCase(),role:'teknisi'}});
  } catch(e) { if(e.code==='ER_DUP_ENTRY')return res.status(409).json({error:'Email sudah terdaftar. Silakan login atau gunakan email lain.'}); throw e; }
}));
app.post('/api/v1/auth/login', asyncHandler(async (req,res) => {
  const schema = z.object({ email:z.string().email(), password:z.string().min(1) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:'Masukkan email dan kata sandi yang valid.' });
  const [rows] = await db.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [parsed.data.email.toLowerCase()]);
  const user = rows[0];
  if (!user || !bcrypt.compareSync(parsed.data.password,user.password_hash)) return res.status(401).json({ error:'Email atau kata sandi tidak sesuai.' });
  const token = jwt.sign({ id:user.id, email:user.email, name:user.name, role:user.role }, JWT_SECRET, { expiresIn:'12h' });
  res.json({ token, user:{ id:user.id, email:user.email, name:user.name, role:user.role }, expiresIn:43200 });
}));
app.get('/api/v1/auth/me', auth, (req,res) => res.json({ user:req.user }));

// Semua pengguna terautentikasi (Teknisi maupun Administrator) dapat mengganti password sendiri.
app.post('/api/v1/auth/change-password', auth, asyncHandler(async (req,res)=>{
  const schema=z.object({
    currentPassword:z.string().min(1).max(128),
    newPassword:z.string().min(8).max(128),
    confirmPassword:z.string().min(8).max(128)
  });
  const parsed=schema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Kata sandi baru minimal 8 karakter dan seluruh isian wajib valid.'});
  const {currentPassword,newPassword,confirmPassword}=parsed.data;
  if(newPassword!==confirmPassword)return res.status(400).json({error:'Konfirmasi kata sandi baru tidak sama.'});
  if(currentPassword===newPassword)return res.status(400).json({error:'Kata sandi baru harus berbeda dari kata sandi saat ini.'});
  const [rows]=await db.execute('SELECT password_hash FROM users WHERE id=? LIMIT 1',[req.user.id]);
  if(!rows.length)return res.status(404).json({error:'Akun tidak ditemukan.'});
  if(!await bcrypt.compare(currentPassword,rows[0].password_hash))return res.status(401).json({error:'Kata sandi saat ini tidak sesuai.'});
  await db.execute('UPDATE users SET password_hash=? WHERE id=?',[await bcrypt.hash(newPassword,12),req.user.id]);
  res.json({message:'Kata sandi akun berhasil diperbarui.'});
}));

// Endpoint khusus teknisi untuk membaca ringkasan stok inventaris.
app.get('/api/v1/technician/stock', auth, asyncHandler(async (req,res)=>{
  if(req.user.role!=='teknisi') return res.status(403).json({error:'Endpoint ini khusus akun teknisi.'});
  const [rows]=await db.execute('SELECT id,sku,brand,model,stock,updated_at FROM products ORDER BY brand ASC,model ASC');
  res.json({data:rows.map(row=>({...row,stock:Number(row.stock)})),total:rows.length});
}));

app.get('/api/v1/products', asyncHandler(async (req,res) => {
  const {where,params}=productFilters(req.query);
  const limit=Math.min(200,Math.max(1,Number(req.query.limit)||100));
  const offset=Math.max(0,Number(req.query.offset)||0);
  const [rows] = await db.execute(`SELECT * FROM products ${where} ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?`, [...params,limit,offset]);
  const [counts] = await db.execute(`SELECT COUNT(*) AS n FROM products ${where}`, params);
  res.json({ data:rows.map(safeProduct), total:Number(counts[0].n), limit, offset });
}));
app.get('/api/v1/products/:id', asyncHandler(async (req,res) => {
  const p=await getProduct(Number(req.params.id));
  if(!p)return res.status(404).json({error:'Produk tidak ditemukan.'});
  res.json({data:safeProduct(p)});
}));
app.post('/api/v1/products', auth, requireAdmin, asyncHandler(async (req,res) => {
  const parsed=productSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Data produk belum valid.',details:parsed.error.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
  const d=parsed.data;
  try {
    const [result]=await db.execute('INSERT INTO products (sku,brand,model,processor,ram_gb,storage_gb,storage_type,gpu,screen_inches,`condition`,price,stock,description,image_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [d.sku,d.brand,d.model,d.processor,d.ram_gb,d.storage_gb,d.storage_type,d.gpu,d.screen_inches,d.condition,d.price,d.stock,d.description,d.image_url]);
    res.status(201).json({message:'Produk berhasil ditambahkan.',data:safeProduct(await getProduct(result.insertId))});
  } catch(e) { if(e.code==='ER_DUP_ENTRY')return res.status(409).json({error:'SKU sudah digunakan. Gunakan SKU lain.'}); throw e; }
}));
app.put('/api/v1/products/:id', auth, requireAdmin, asyncHandler(async (req,res) => {
  const parsed=productSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Data produk belum valid.',details:parsed.error.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
  const id=Number(req.params.id); if(!await getProduct(id))return res.status(404).json({error:'Produk tidak ditemukan.'});
  const d=parsed.data;
  try {
    await db.execute('UPDATE products SET sku=?,brand=?,model=?,processor=?,ram_gb=?,storage_gb=?,storage_type=?,gpu=?,screen_inches=?,`condition`=?,price=?,stock=?,description=?,image_url=? WHERE id=?', [d.sku,d.brand,d.model,d.processor,d.ram_gb,d.storage_gb,d.storage_type,d.gpu,d.screen_inches,d.condition,d.price,d.stock,d.description,d.image_url,id]);
    res.json({message:'Perubahan produk berhasil disimpan.',data:safeProduct(await getProduct(id))});
  } catch(e) { if(e.code==='ER_DUP_ENTRY')return res.status(409).json({error:'SKU sudah digunakan. Gunakan SKU lain.'}); throw e; }
}));
app.delete('/api/v1/products/:id', auth, requireAdmin, asyncHandler(async (req,res) => {
  const [result]=await db.execute('DELETE FROM products WHERE id=?',[Number(req.params.id)]);
  if(!result.affectedRows)return res.status(404).json({error:'Produk tidak ditemukan.'});
  res.json({message:'Produk berhasil dihapus.'});
}));

app.post('/api/v1/users', auth, requireAdmin, asyncHandler(async (req,res)=>{
  const schema=z.object({name:z.string().trim().min(2).max(120),email:z.string().trim().email().max(190),password:z.string().min(10).max(128)});
  const parsed=schema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Data akun teknisi belum valid.',details:parsed.error.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
  const {name,email,password}=parsed.data;
  try {
    const [result]=await db.execute('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)',[name,email.toLowerCase(),await bcrypt.hash(password,12),'teknisi']);
    res.status(201).json({message:'Akun teknisi berhasil ditambahkan.',user:{id:result.insertId,name,email:email.toLowerCase(),role:'teknisi'}});
  } catch(error) {
    if(error.code==='ER_DUP_ENTRY')return res.status(409).json({error:'Email sudah terdaftar. Gunakan email lain.'});
    throw error;
  }
}));

app.get('/api/v1/users', auth, requireAdmin, asyncHandler(async (_req,res)=>{
  const [rows]=await db.execute('SELECT id,name,email,role,created_at FROM users ORDER BY created_at DESC');
  res.json({data:rows.map(row=>({...row,is_primary_admin:isPrimaryAdmin(row)}))});
}));
app.patch('/api/v1/users/:id/role', auth, requireAdmin, asyncHandler(async (req,res)=>{
  const parsed=z.object({role:z.enum(['admin','teknisi'])}).safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Role harus admin atau teknisi.'});
  const id=Number(req.params.id);
  if(id===Number(req.user.id) && parsed.data.role!=='admin')return res.status(400).json({error:'Anda tidak dapat menurunkan role akun sendiri.'});
  if(parsed.data.role!=='admin') { const [admins]=await db.execute("SELECT COUNT(*) AS total FROM users WHERE role='admin'"); const [target]=await db.execute('SELECT role FROM users WHERE id=?',[id]); if(target[0]?.role==='admin' && Number(admins[0].total)<=1)return res.status(400).json({error:'Minimal harus ada satu administrator aktif.'}); }
  const [result]=await db.execute('UPDATE users SET role=? WHERE id=?',[parsed.data.role,id]);
  if(!result.affectedRows)return res.status(404).json({error:'Pengguna tidak ditemukan.'});
  res.json({message:'Role pengguna berhasil diperbarui.'});
}));
app.patch('/api/v1/users/:id/password', auth, requireAdmin, asyncHandler(async (req,res)=>{
  const parsed=z.object({newPassword:z.string().min(8).max(128),confirmPassword:z.string().min(8).max(128)}).safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Kata sandi minimal 8 karakter dan harus valid.'});
  if(parsed.data.newPassword!==parsed.data.confirmPassword)return res.status(400).json({error:'Konfirmasi kata sandi tidak sama.'});
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'ID pengguna tidak valid.'});
  if(id===Number(req.user.id))return res.status(400).json({error:'Untuk mengganti kata sandi sendiri, gunakan menu Ganti Password.'});
  const [target]=await db.execute('SELECT id,name,email,role FROM users WHERE id=? LIMIT 1',[id]);
  if(!target.length)return res.status(404).json({error:'Pengguna tidak ditemukan.'});
  if(isPrimaryAdmin(target[0]))return res.status(403).json({error:'Kata sandi administrator utama hanya dapat diubah oleh pemilik akun melalui menu Ganti Password.'});
  await db.execute('UPDATE users SET password_hash=? WHERE id=?',[await bcrypt.hash(parsed.data.newPassword,12),id]);
  res.json({message:`Kata sandi akun ${target[0].name} berhasil diperbarui.`});
}));

app.delete('/api/v1/users/:id', auth, requireAdmin, asyncHandler(async (req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'ID pengguna tidak valid.'});
  if(id===Number(req.user.id))return res.status(400).json({error:'Anda tidak dapat menghapus akun yang sedang digunakan.'});
  const [target]=await db.execute('SELECT id,name,email,role FROM users WHERE id=? LIMIT 1',[id]);
  if(!target.length)return res.status(404).json({error:'Pengguna tidak ditemukan.'});
  if(isPrimaryAdmin(target[0]))return res.status(403).json({error:'Akun administrator utama tidak dapat dihapus oleh administrator lain.'});
  if(target[0].role==='admin'){
    const [admins]=await db.execute("SELECT COUNT(*) AS total FROM users WHERE role='admin'");
    if(Number(admins[0].total)<=1)return res.status(400).json({error:'Minimal harus ada satu administrator aktif.'});
  }
  try {
    const [result]=await db.execute('DELETE FROM users WHERE id=?',[id]);
    if(!result.affectedRows)return res.status(404).json({error:'Akun pengguna tidak ditemukan atau sudah dihapus.'});
    res.json({message:`Akun ${target[0].name} berhasil dihapus.`});
  } catch(error) {
    if(error.code==='ER_ROW_IS_REFERENCED_2'||error.code==='ER_ROW_IS_REFERENCED_NO_ACTION')return res.status(409).json({error:'Akun masih memiliki data terkait. Hapus atau arsipkan data terkait terlebih dahulu.'});
    throw error;
  }
}));
app.get('/api/v1/products/:id/image', asyncHandler(async (req,res)=>{
  const [rows]=await db.execute('SELECT image_data,mime_type FROM product_images WHERE product_id=?',[Number(req.params.id)]);
  if(!rows.length)return res.status(404).json({error:'Gambar produk tidak ditemukan.'});
  res.setHeader('Content-Type',rows[0].mime_type); res.setHeader('Cache-Control','public, max-age=3600'); res.send(rows[0].image_data);
}));
app.post('/api/v1/products/:id/image', auth, requireAdmin, upload.single('image'), asyncHandler(async (req,res)=>{
  if(!req.file)return res.status(400).json({error:'Pilih gambar JPG, PNG, atau WebP maksimal 5 MB.'});
  const id=Number(req.params.id); if(!await getProduct(id))return res.status(404).json({error:'Produk tidak ditemukan.'});
  await db.execute(`INSERT INTO product_images (product_id,image_data,mime_type,file_name) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE image_data=VALUES(image_data),mime_type=VALUES(mime_type),file_name=VALUES(file_name)`,[id,req.file.buffer,req.file.mimetype,req.file.originalname]);
  const imageUrl=`/api/v1/products/${id}/image`; await db.execute('UPDATE products SET image_url=? WHERE id=?',[imageUrl,id]);
  res.json({message:'Gambar laptop berhasil disimpan ke database.',image_url:imageUrl});
}));
app.delete('/api/v1/products/:id/image', auth, requireAdmin, asyncHandler(async (req,res)=>{
  await db.execute('DELETE FROM product_images WHERE product_id=?',[Number(req.params.id)]);
  await db.execute("UPDATE products SET image_url='' WHERE id=?",[Number(req.params.id)]);
  res.json({message:'Gambar produk berhasil dihapus.'});
}));

app.get('/api/v1/analytics', asyncHandler(async (_req,res) => {
  const [[summaryRows],[byBrand],[byCondition],[priceBands],[stockStatus],[topValue],[lowRows]] = await Promise.all([
    db.execute(`SELECT COUNT(*) AS product_count, COALESCE(SUM(stock),0) AS total_stock, COALESCE(SUM(stock*price),0) AS inventory_value, COALESCE(AVG(price),0) AS average_price, COALESCE(SUM(CASE WHEN stock=0 THEN 1 ELSE 0 END),0) AS out_of_stock, COALESCE(SUM(CASE WHEN stock>0 THEN 1 ELSE 0 END),0) AS available_products FROM products`),
    db.execute('SELECT brand AS name, COUNT(*) AS products, SUM(stock) AS stock, ROUND(AVG(price)) AS average_price FROM products GROUP BY brand ORDER BY products DESC, brand'),
    db.execute('SELECT `condition` AS name, COUNT(*) AS value FROM products GROUP BY `condition` ORDER BY value DESC'),
    db.execute(`SELECT CASE WHEN price < 4000000 THEN '< Rp4 jt' WHEN price < 6000000 THEN 'Rp4–6 jt' WHEN price < 8000000 THEN 'Rp6–8 jt' ELSE '≥ Rp8 jt' END AS name, COUNT(*) AS value FROM products GROUP BY name ORDER BY MIN(price)`),
    db.execute(`SELECT CASE WHEN stock=0 THEN 'Stok habis' WHEN stock<=2 THEN 'Stok menipis' ELSE 'Tersedia' END AS name, COUNT(*) AS value FROM products GROUP BY name`),
    db.execute('SELECT brand,model,price,stock,ram_gb,storage_gb FROM products ORDER BY price DESC LIMIT 5'),
    db.execute('SELECT COUNT(*) AS n FROM products WHERE stock BETWEEN 1 AND 2')
  ]);
  const summary=summaryRows[0];
  const insights=[];
  if(Number(summary.out_of_stock))insights.push(`${summary.out_of_stock} produk tidak memiliki stok. Periksa ketersediaan sebelum menawarkan produk kepada calon pembeli.`);
  if(Number(lowRows[0].n))insights.push(`${lowRows[0].n} produk memiliki stok 1–2 unit; pertimbangkan pengecekan pengadaan.`);
  if(byBrand.length)insights.push(`Merek dengan jumlah model terbanyak saat ini adalah ${byBrand[0].name} (${byBrand[0].products} model).`);
  if(Number(summary.product_count))insights.push(`Nilai inventaris indikatif berdasarkan harga jual × stok adalah Rp${Math.round(Number(summary.inventory_value)).toLocaleString('id-ID')}.`);
  res.json({summary,byBrand,byCondition,priceBands,stockStatus,topValue:topValue.map(safeProduct),insights,notice:'Analisis dihitung dari data katalog saat ini. Nilai inventaris bukan laporan akuntansi atau data penjualan.'});
}));

function localDescription(p) { return `${p.brand} ${p.model} merupakan laptop ${p.condition.toLowerCase()} yang ditawarkan seharga Rp${Number(p.price).toLocaleString('id-ID')}. Perangkat ini menggunakan ${p.processor}, RAM ${p.ram_gb} GB, penyimpanan ${p.storage_gb} GB ${p.storage_type}, serta grafis ${p.gpu}. Layarnya berukuran ${p.screen_inches} inci. ${p.stock>0?`Stok saat ini tersedia ${p.stock} unit.`:'Stok saat ini habis; konfirmasikan ketersediaan sebelum pemesanan.'} ${p.description || 'Cocok dipertimbangkan sesuai kebutuhan produktivitas dan anggaran calon pembeli.'} Pastikan seluruh spesifikasi dan kondisi diperiksa kembali sebelum deskripsi dipublikasikan.`; }
async function generateWithProvider(messages, temperature=0.3) {
  if(!process.env.OPENAI_API_KEY)return null;
  const base=(process.env.OPENAI_BASE_URL||'https://api.openai.com/v1').replace(/\/$/,'');
  const response=await fetch(`${base}/chat/completions`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${process.env.OPENAI_API_KEY}`},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',messages,temperature})});
  if(!response.ok){const err=await response.text();throw new Error(`Layanan AI merespons ${response.status}: ${err.slice(0,180)}`);}
  const data=await response.json(); return {text:data.choices?.[0]?.message?.content?.trim()||'',model:data.model||process.env.OPENAI_MODEL||'provider-model'};
}
app.post('/api/v1/ai/description', auth, requireAdmin, asyncHandler(async (req,res) => {
  const parsed=productSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Lengkapi spesifikasi produk yang valid sebelum membuat deskripsi.'});
  const p=parsed.data;
  try {
    const response = await fetch(`${process.env.GENAI_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/generate-description`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-GenAI-Key': process.env.GENAI_SERVICE_API_KEY || ''
      },
      body: JSON.stringify({
        // ProductSpec di FastAPI memakai extra='forbid'.
        // Kirim hanya field yang didefinisikan oleh schema ProductSpec.
        // sku, description, dan image_url tetap disimpan/digunakan di Node.js.
        product: {
          brand: p.brand,
          model: p.model,
          processor: p.processor,
          ram_gb: p.ram_gb,
          storage_gb: p.storage_gb,
          storage_type: p.storage_type,
          gpu: p.gpu,
          screen_inches: p.screen_inches,
          condition: p.condition,
          price: p.price,
          stock: p.stock
        },
        provider: process.env.GENAI_PROVIDER || 'openai',
        language: 'id',
        tone: 'professional'
      }),
      signal: AbortSignal.timeout(40000)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = result.detail;
      const message = Array.isArray(detail)
        ? detail.map(item => {
            const field = Array.isArray(item.loc) ? item.loc.join('.') : '';
            return `${field ? field + ': ' : ''}${item.msg || JSON.stringify(item)}`;
          }).join('; ')
        : (typeof detail === 'string'
            ? detail
            : (result.error || (detail ? JSON.stringify(detail) : 'Layanan Gen AI gagal memproses permintaan.')));
      console.error('[GENAI] FastAPI HTTP', response.status, message);
      return res.status(response.status === 400 || response.status === 422 ? response.status : 502).json({error: message});
    }
    const generated = result.data || {};
    const text = generated.description || '';
    if (!text) return res.status(502).json({error:'Layanan Gen AI tidak mengembalikan deskripsi.'});
    const model = `${generated.provider || 'genai'}:${generated.model || 'unknown'}`;
    const [info]=await db.execute(
      'INSERT INTO ai_history (user_id,kind,prompt,response,model) VALUES (?,?,?,?,?)',
      [req.user.id,'description',JSON.stringify(p),text,model]
    );
    res.json({
      data: {
        text,
        title: generated.title,
        highlights: generated.highlights || [],
        target_users: generated.target_users || [],
        data_context: generated.data_context || [],
        warning: generated.warning || [],
        model,
        historyId: info.insertId,
        source: 'fastapi-genai',
        notice: 'Draf AI wajib ditinjau dan diverifikasi sebelum dipublikasikan.'
      }
    });
  } catch(e) {
    const timeout = e.name === 'TimeoutError' || e.name === 'AbortError';
    res.status(timeout ? 504 : 502).json({
      error: timeout
        ? 'Layanan Gen AI terlalu lama merespons. Silakan coba kembali.'
        : 'Layanan Gen AI tidak dapat dihubungi. Jalankan FastAPI pada http://127.0.0.1:8000 dan periksa GENAI_BASE_URL.'
    });
  }
}));

function extractLaptopFeatures(question) {
  // Mendukung prompt natural language, termasuk "2 GB 128 GB" tanpa label RAM/storage.
  const q = String(question || '').toLowerCase()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/[;|,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const firstMatch = (regex, group=1) => {
    const m = q.match(regex);
    return m && m[group] ? m[group].trim() : null;
  };
  const brand = firstMatch(/\b(acer|asus|lenovo|hp|hewlett[- ]packard|dell|axioo|zyrex|msi|apple|macbook|infinix|gigabyte|razer|samsung)\b/);
  const processor = firstMatch(/\b(intel\s*(?:core\s*)?(?:i[3579]|ultra\s*[579])(?:\s*[- ]?\s*\d{3,5}[a-z]{0,3})?|intel\s*celeron(?:\s*[a-z]?\s*\d{3,5}[a-z]{0,3})?|celeron(?:\s*[a-z]?\s*\d{3,5}[a-z]{0,3})?|intel\s*pentium(?:\s*(?:gold|silver)?\s*\d{3,5}[a-z]{0,3})?|pentium(?:\s*(?:gold|silver)?\s*\d{3,5}[a-z]{0,3})?|intel\s*atom(?:\s*[a-z]?\s*\d{3,5}[a-z]{0,3})?|amd\s*ryzen\s*[3579](?:\s*\d{3,5}[a-z]{0,3})?|ryzen\s*[3579](?:\s*\d{3,5}[a-z]{0,3})?|amd\s*athlon(?:\s*\d{3,5}[a-z]{0,3})?|athlon(?:\s*\d{3,5}[a-z]{0,3})?|core\s*i[3579](?:\s*[- ]?\s*\d{3,5}[a-z]{0,3})?)\b/);

  const gbValues = [...q.matchAll(/\b(\d{1,4})\s*gb\b/g)].map(m => Number(m[1]));
  const explicitRam = firstMatch(/\bram\s*[:=-]?\s*(\d{1,3})\s*gb\b/)
    || firstMatch(/\b(\d{1,3})\s*gb\s*ram\b/);
  const explicitStorage = q.match(/\b(?:ssd|hdd|storage|penyimpanan)\s*[:=-]?\s*(\d{2,4})\s*gb\b|\b(\d{2,4})\s*gb\s*(ssd|hdd)\b/);
  let ramGb = explicitRam ? Number(explicitRam) : null;
  let storageGb = explicitStorage ? Number(explicitStorage[1] || explicitStorage[2]) : null;
  if (ramGb === null && gbValues.length >= 2) {
    const likelyRam = gbValues.find(value => value >= 1 && value <= 64);
    if (likelyRam !== undefined) ramGb = likelyRam;
  }
  if (storageGb === null && gbValues.length >= 2) {
    const remaining = gbValues.filter(value => value !== ramGb);
    if (remaining.length) storageGb = Math.max(...remaining);
  }
  const storageType = /\bssd\b/.test(q) ? 'SSD' : (/\bhdd\b/.test(q) ? 'HDD' : null);
  const screen = firstMatch(/\b(?:layar\s*)?(\d{1,2}(?:\.\d{1,2})?)\s*(?:inch|inci|in|\")\b/);
  const year = firstMatch(/\b(?:tahun\s*)?(20(?:1\d|2\d))\b/);
  const gpu = firstMatch(/\b(rtx\s*\d{3,4}(?:\s*ti)?|gtx\s*\d{3,4}(?:\s*ti)?|radeon\s*(?:rx\s*)?\d{3,4}|intel\s*(?:uhd|iris(?:\s*xe)?)|uhd\s*graphics|iris\s*xe|mx\d{3})\b/);
  const condition = /\b(bekas|second|used|seken)\b/.test(q) ? 'Used' : (/\b(baru|new|brand new)\b/.test(q) ? 'New' : null);
  let category = null;
  if (/\b(gaming|game|main game)\b/.test(q)) category = 'Gaming';
  else if (/\b(desain|design|editing|render|video editing)\b/.test(q)) category = 'Consumer';
  else if (/\b(bisnis|business|kantor|office|kerja)\b/.test(q)) category = 'Business';
  else if (/\b(sekolah|kuliah|mahasiswa|belajar|student)\b/.test(q)) category = 'Consumer';
  let target_usage = null;
  if (/\b(gaming|game|main game)\b/.test(q)) target_usage = 'Gaming';
  else if (/\b(desain|design|editing|render)\b/.test(q)) target_usage = 'Design';
  else if (/\b(kantor|office|kerja|bisnis)\b/.test(q)) target_usage = 'Office';
  else if (/\b(sekolah|kuliah|mahasiswa|belajar)\b/.test(q)) target_usage = 'Student';
  return {
    brand: brand ? brand.replace(/hewlett[- ]packard/g, 'HP').replace(/macbook/g, 'Apple') : null,
    processor: processor ? processor.replace(/\s+/g, ' ').trim() : null,
    ram_gb: ramGb,
    storage_gb: storageGb,
    storage_type: storageType,
    gpu: gpu ? gpu.replace(/\s+/g, ' ').toUpperCase() : null,
    screen_inches: screen ? Number(screen.replace(',', '.')) : null,
    condition, category, target_usage,
    year: year ? Number(year) : null
  };
}

function formatRupiah(value) {
  const n = Number(value);
  return Number.isFinite(n) ? `Rp${Math.round(n).toLocaleString('id-ID')}` : 'Tidak tersedia';
}

function buildCatalogPriceFallback(features, products) {
  const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const processorTokens = normalize(features.processor).split(' ').filter(Boolean);
  const scored = products.map(product => {
    let score = 0;
    if (features.brand && normalize(product.brand) === normalize(features.brand)) score += 5;
    if (features.processor && normalize(product.processor).includes(normalize(features.processor))) score += 4;
    if (features.condition && normalize(product.condition) === normalize(features.condition)) score += 2;
    if (features.ram_gb != null && Number(product.ram_gb) === Number(features.ram_gb)) score += 2;
    if (features.storage_gb != null && Number(product.storage_gb) === Number(features.storage_gb)) score += 1;
    if (features.screen_inches != null && Number(product.screen_inches) && Math.abs(Number(product.screen_inches) - Number(features.screen_inches)) <= 0.3) score += 1;
    if (!features.processor && processorTokens.length) score += 0;
    return { product, score };
  }).filter(item => item.score >= 5).sort((a,b) => b.score-a.score);
  const matches = scored.slice(0, 5).map(item => item.product);
  if (!matches.length) {
    return 'Saya berhasil membaca spesifikasi laptop yang Anda tuliskan, tetapi belum menemukan produk pembanding yang cukup relevan di katalog untuk memberikan estimasi yang bertanggung jawab. Silakan lengkapi tipe prosesor atau kapasitas RAM/storage, atau coba kembali setelah data pembanding tersedia.';
  }
  const prices = matches.map(p => Number(p.price)).filter(Number.isFinite).sort((a,b)=>a-b);
  if (!prices.length) return 'Spesifikasi berhasil dibaca, tetapi harga produk pembanding belum tersedia di katalog LaptopHub.';
  const median = prices.length % 2 ? prices[(prices.length-1)/2] : (prices[prices.length/2-1]+prices[prices.length/2])/2;
  const examples = matches.map(p => `${p.brand} ${p.model} (${formatRupiah(p.price)}, kondisi ${p.condition || 'tidak tercantum'})`).join('; ');
  return `Layanan prediksi otomatis sedang tidak tersedia, sehingga saya menggunakan pembanding dari katalog LaptopHub. Berdasarkan ${matches.length} produk dengan spesifikasi paling mendekati, kisaran harga yang tercatat adalah ${formatRupiah(prices[0])}–${formatRupiah(prices[prices.length-1])}, dengan nilai tengah ${formatRupiah(median)}.\n\nProduk pembanding: ${examples}.\n\nIni merupakan estimasi berbasis harga katalog pembanding, bukan hasil model prediksi atau data transaksi pasar. Kondisi fisik, kelengkapan, dan variasi model dapat memengaruhi harga akhir.`;
}

function unwrapPredictionResult(payload) {
  const candidates = [payload?.data, payload?.result, payload?.prediction, payload];
  for (const item of candidates) {
    if (item && typeof item === 'object') {
      const value = item.predicted_price ?? item.prediction ?? item.estimated_price ?? item.price ?? item.predictedPrice;
      if (value !== undefined && value !== null && Number.isFinite(Number(value))) {
        return {
          predicted_price: Number(value),
          model: item.model || item.model_name || payload.model || 'ML price model',
          details: item
        };
      }
    }
  }
  return null;
}

app.post('/api/v1/ai/chat', optionalAuth, asyncHandler(async (req,res) => {
  const schema=z.object({message:z.string().trim().min(1).max(1000)});
  const parsed=schema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Pertanyaan wajib diisi (maksimal 1.000 karakter).'});

  const question=parsed.data.message;
  const q=question.toLowerCase();
  const [products]=await db.execute('SELECT sku,brand,model,processor,ram_gb,storage_gb,storage_type,gpu,screen_inches,`condition`,price,stock,description FROM products ORDER BY brand,model');
  const relevant=products.filter(p=>`${p.sku} ${p.brand} ${p.model} ${p.processor} ${p.description}`.toLowerCase().split(/\s+/).some(w=>w.length>2&&q.includes(w))).slice(0,8);
  const context=(relevant.length?relevant:products).slice(0,25);
  const outside=/(resep|politik|cuaca|diagnos|obat|berita dunia|crypto|saham|hukum perceraian)/i.test(question);
  const predictPriceQuestion=/(prediksi|prediksikan|estimasi|estimasikan|perkiraan|taksir|nilai jual|harga pasar)/i.test(question)
    || (/\bharga\b/i.test(question) && /(ram|ssd|hdd|gb|inci|intel|ryzen|rtx|gtx|laptop)/i.test(question));
  // Pertanyaan stok dijawab langsung dari tabel products, bukan diserahkan ke LLM.
  const stockQuestion=/\b(stok|stock|persediaan|ketersediaan|tersedia|sisa unit|berapa unit)\b/i.test(question);
  const allStockQuestion=/(?:stock|stok|persediaan)\s*(?:apa saja|apa|yang tersedia|yang ada|semua|seluruh|laptop apa saja)|(?:apa saja|daftar|list|tampilkan semua)\s+(?:stock|stok|persediaan)|semua\s+(?:stock|stok|persediaan)/i.test(question);
  const stockProductTokens=q
    // Hapus kata tanya, kata pembanding, dan kata permintaan.
    // Dengan demikian "paling murah" dan "stok masih banyak" tidak dianggap nama produk.
    .replace(/\b(berapa|minta|tolong|berikan|kasih|beri|lihatkan|tampilkan|tunjukkan|cek|cekkan|stok|stock|persediaan|ketersediaan|tersedia|sisa|unit|produk|laptop|nya|dong|ada|apakah|apa|kah|ke|pada|untuk|saya|aku|kami|kita|please|the|me|all|semua|seluruh|daftar|list|mana|yang|masih|banyak|paling|murah|termurah|terendah|mahal|termahal|sedikit|sedikitnya|tinggi|tertinggi|rendah|terbanyak|terbesar|dan|atau|dengan|di|dari|ini|itu|available|cheapest|lowest|price|spesifikasi|spesifikasinya|spesifikasinya|spek|detail|rinci|lengkap|bandingkan|perbandingan|banding|compare|dibandingkan|beda|perbedaan|rekomendasi|rekomendasikan|sarankan|saran|terbaik|bagus|cocok|pilihkan|pilih|untuk|gaming|kerja|kuliah|sekolah|saja|apapun|pun|dong|nih|ya|kah)\b/g,' ')
    .split(/[^a-z0-9]+/).filter(token=>token.length>=3);
  const stockMatches=(!stockProductTokens.length || allStockQuestion)
    ? products
    : products.filter(p=>{
        const productText=`${p.sku} ${p.brand} ${p.model} ${p.processor}`.toLowerCase();
        return stockProductTokens.some(token=>productText.includes(token));
      });
  const cheapestAvailableQuestion=/(paling murah|termurah|harga terendah|cheapest|lowest price)/i.test(question)
    || (/(murah|harga rendah)/i.test(question) && /(tersedia|stok|stock|available)/i.test(question));
  const highestStockQuestion=/(stok|stock|persediaan)/i.test(question)
    && /(masih banyak|paling banyak|terbanyak|stok banyak|jumlah terbanyak)/i.test(question);
  const specificationQuestion=/(spesifikasi|spesifikasinya|spek|detail produk|rincian produk)/i.test(question);
  const comparisonQuestion=/(bandingkan|perbandingan|dibandingkan|compare|perbedaan|beda|lebih baik)/i.test(question);
  const recommendationQuestion=/(rekomendasi|rekomendasikan|sarankan|saran|terbaik|paling cocok|yang bagus)/i.test(question);
  let answer,model='local-catalog-v1',source='catalog-data';

  try {
    if(outside) {
      answer='Maaf, saya dirancang untuk membantu pertanyaan seputar katalog, spesifikasi, harga, dan stok laptop LaptopHub. Silakan tanyakan kebutuhan laptop atau detail produk yang tersedia.';
    } else if(specificationQuestion) {
      const selected=stockProductTokens.length ? stockMatches : products;
      console.log('========== LAPTOPHUB DATABASE SPECIFICATION DEBUG ==========');
      console.log('[SPEC] Pertanyaan:', question);
      console.log('[SPEC] Produk ditemukan:', selected.length);
      const value=(v,unit='') => v===null || v===undefined || v==='' ? 'Tidak tercantum' : `${v}${unit}`;
      answer=selected.length
        ? `Berikut spesifikasi produk berdasarkan database LaptopHub:\n\n${selected.slice(0,10).map(p=>[
            `• ${p.brand} ${p.model}`,
            `  Prosesor: ${value(p.processor)}`,
            `  RAM: ${value(p.ram_gb,' GB')}`,
            `  Penyimpanan: ${value(p.storage_gb,' GB')} ${value(p.storage_type)}`,
            `  GPU: ${value(p.gpu)}`,
            `  Layar: ${value(p.screen_inches,' inci')}`,
            `  Kondisi: ${value(p.condition)}`,
            `  Harga: Rp${Number(p.price||0).toLocaleString('id-ID')}`,
            `  Stok: ${Number(p.stock||0)>0?`${p.stock} unit`:'Habis'}`
          ].join('\n')).join('\n\n')}`
        : 'Belum ada data produk yang dapat ditampilkan dari database LaptopHub.';
      if(selected.length>10) answer+=`\n\nMenampilkan 10 dari ${selected.length} produk.`;
      model='database-product-specifications';
      source='mysql-products';
    } else if(comparisonQuestion) {
      const selected=stockProductTokens.length ? stockMatches : products.filter(p=>Number(p.stock)>0);
      console.log('========== LAPTOPHUB DATABASE COMPARISON DEBUG ==========');
      console.log('[COMPARE] Pertanyaan:', question);
      console.log('[COMPARE] Produk dibandingkan:', selected.length);
      const value=(v,unit='') => v===null || v===undefined || v==='' ? 'Tidak tercantum' : `${v}${unit}`;
      answer=selected.length
        ? `Perbandingan laptop berdasarkan data database LaptopHub:\n\n${selected.slice(0,8).map(p=>[
            `• ${p.brand} ${p.model}`,
            `  Harga: Rp${Number(p.price||0).toLocaleString('id-ID')}`,
            `  Prosesor: ${value(p.processor)}`,
            `  RAM: ${value(p.ram_gb,' GB')}`,
            `  Penyimpanan: ${value(p.storage_gb,' GB')} ${value(p.storage_type)}`,
            `  GPU: ${value(p.gpu)}`,
            `  Layar: ${value(p.screen_inches,' inci')}`,
            `  Stok: ${Number(p.stock||0)>0?`${p.stock} unit`:'Habis'}`
          ].join('\n')).join('\n\n')}`
        : 'Belum ada produk yang cocok untuk dibandingkan. Sebutkan nama atau merek laptop yang ingin dibandingkan.';
      if(selected.length>8) answer+=`\n\nMenampilkan 8 dari ${selected.length} produk.`;
      model='database-product-comparison';
      source='mysql-products';
    } else if(recommendationQuestion) {
      const selected=(stockProductTokens.length ? stockMatches : products)
        .filter(p=>Number(p.stock)>0)
        .sort((a,b)=>Number(a.price)-Number(b.price))
        .slice(0,5);
      console.log('========== LAPTOPHUB DATABASE RECOMMENDATION DEBUG ==========');
      console.log('[RECOMMEND] Pertanyaan:', question);
      console.log('[RECOMMEND] Produk tersedia:', selected.length);
      answer=selected.length
        ? `Berikut rekomendasi laptop yang tersedia di LaptopHub berdasarkan data katalog, dengan mempertimbangkan ketersediaan dan harga:\n\n${selected.map((p,i)=>`${i+1}. ${p.brand} ${p.model} — Rp${Number(p.price||0).toLocaleString('id-ID')}\n   ${p.processor||'Prosesor tidak tercantum'}, RAM ${p.ram_gb??'—'} GB, ${p.storage_gb??'—'} GB ${p.storage_type||''}, stok ${p.stock} unit.`).join('\n\n')}\n\nRekomendasi ini merupakan shortlist berdasarkan spesifikasi, harga, dan stok yang tercatat. Pilihan terbaik bergantung pada kebutuhan penggunaan Anda.`
        : 'Saat ini belum ada laptop dengan stok tersedia untuk direkomendasikan.';
      model='database-product-recommendation';
      source='mysql-products';
    } else if(cheapestAvailableQuestion) {
      const candidates=stockMatches.filter(p=>Number(p.stock)>0).sort((a,b)=>Number(a.price)-Number(b.price));
      console.log('========== LAPTOPHUB DATABASE CHEAPEST DEBUG ==========');
      console.log('[CATALOG] Pertanyaan:', question);
      console.log('[CATALOG] Produk tersedia yang cocok:', candidates.length);
      if(!candidates.length) {
        answer='Saat ini tidak ada produk dengan stok tersedia yang cocok di database LaptopHub.';
      } else {
        const cheapest=candidates[0];
        answer=`Laptop paling murah yang masih tersedia adalah ${cheapest.brand} ${cheapest.model} dengan harga Rp${Number(cheapest.price).toLocaleString('id-ID')} dan stok ${cheapest.stock} unit.`;
        if(candidates.length>1) {
          answer+=`\n\nAlternatif lainnya: ${candidates.slice(1,4).map(p=>`${p.brand} ${p.model} (Rp${Number(p.price).toLocaleString('id-ID')}, stok ${p.stock})`).join('; ')}.`;
        }
      }
      model='database-cheapest-available';
      source='mysql-products';
    } else if(stockQuestion) {
      const totalProducts=stockMatches.length;
      const totalUnits=stockMatches.reduce((sum,p)=>sum+Number(p.stock||0),0);
      const available=stockMatches.filter(p=>Number(p.stock)>0);
      const unavailable=stockMatches.filter(p=>Number(p.stock)<=0);

      console.log('========== LAPTOPHUB DATABASE STOCK DEBUG ==========');
      console.log('[STOCK] Pertanyaan:', question);
      console.log('[STOCK] Mode seluruh katalog:', allStockQuestion);
      console.log('[STOCK] Token filter produk:', stockProductTokens);
      console.log('[STOCK] Produk yang cocok:', totalProducts);
      console.log('[STOCK] Total unit tersedia:', totalUnits);

      if(!totalProducts) {
        answer='Saya tidak menemukan produk yang cocok dengan nama atau spesifikasi tersebut di database LaptopHub. Coba sebutkan merek atau model laptopnya.';
      } else if(highestStockQuestion || !stockProductTokens.length || allStockQuestion) {
        const ranked=[...stockMatches].sort((a,b)=>Number(b.stock||0)-Number(a.stock||0));
        const listed=allStockQuestion ? ranked.filter(p=>Number(p.stock)>0) : ranked;
        answer=listed.length
          ? `Berikut daftar laptop yang tersedia berdasarkan database LaptopHub, diurutkan dari stok terbanyak:\n\n${listed.map(p=>`• ${p.brand} ${p.model} — ${p.stock} unit tersedia | Harga Rp${Number(p.price||0).toLocaleString('id-ID')}`).join('\n')}\n\nRingkasan: ${available.length} produk masih tersedia, ${unavailable.length} produk stoknya habis, dengan total ${totalUnits} unit tersedia.`
          : `Saat ini belum ada laptop dengan stok tersedia di database LaptopHub. Terdapat ${totalProducts} produk yang tercatat, tetapi seluruh stoknya kosong.`;
        if(highestStockQuestion && ranked.length) {
          const top=ranked[0];
          answer=`Stok terbanyak saat ini adalah ${top.brand} ${top.model} dengan ${Number(top.stock||0)} unit.\n\n${answer}`;
        }
      } else {
        answer=stockMatches.map(p=>`${p.brand} ${p.model}: ${Number(p.stock)>0?`${p.stock} unit tersedia`:'stok habis'}.`).join('\n');
      }
      model='database-stock-query';
      source='mysql-products';
    } else if(predictPriceQuestion) {
      const features=extractLaptopFeatures(question);
      console.log('\n========== LAPTOPHUB ML PRICE DEBUG ==========');
      console.log('[ML] Pertanyaan terbaru:', question);
      console.log('[ML] Fitur hasil ekstraksi:', JSON.stringify(features, null, 2));
      const required=['brand','processor','ram_gb','storage_gb','storage_type','gpu','screen_inches','condition','category','target_usage','year'];
      const missing=required.filter(key=>features[key]===null);
      console.log('[ML] Fitur yang tidak disebutkan:', missing);

      try {
        const baseUrl=(process.env.GENAI_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/,'');
        const predictionUrl=`${baseUrl}/api/v1/predict-price`;
        const predictionResponse=await fetch(predictionUrl,{
          method:'POST',
          headers:{'Content-Type':'application/json','X-GenAI-Key':process.env.GENAI_SERVICE_API_KEY || ''},
          body:JSON.stringify(features),
          signal:AbortSignal.timeout(30000)
        });
        const rawBody=await predictionResponse.text();
        let predictionPayload={};
        try { predictionPayload=rawBody ? JSON.parse(rawBody) : {}; }
        catch { predictionPayload={raw:rawBody}; }
        if(!predictionResponse.ok) throw new Error(`FastAPI ${predictionResponse.status}`);
        const prediction=unwrapPredictionResult(predictionPayload);
        if(!prediction) throw new Error('Hasil prediksi tidak memuat nilai harga.');
        answer=`Berdasarkan spesifikasi laptop yang Anda berikan, model Machine Learning memperkirakan harga sebesar ${formatRupiah(prediction.predicted_price)}.\n\nSpesifikasi yang terbaca: ${features.brand || 'merek tidak disebutkan'}, ${features.processor || 'prosesor tidak disebutkan'}, RAM ${features.ram_gb ?? '—'} GB, storage ${features.storage_gb ?? '—'} GB ${features.storage_type || ''}, layar ${features.screen_inches ?? '—'} inci, tahun ${features.year ?? '—'}, kondisi ${features.condition || 'tidak disebutkan'}.\n\nEstimasi ini merupakan keluaran model, bukan harga jual yang dijamin. Fitur yang tidak disebutkan diperlakukan sebagai data kosong oleh layanan prediksi. Pertimbangkan kondisi fisik, kelengkapan, dan harga pasar aktual.`;
        model=prediction.model;
        source='fastapi-ml-price-prediction';
      } catch (predictionError) {
        console.warn('[ML] Prediksi gagal; menggunakan pembanding katalog:', predictionError.message);
        answer=buildCatalogPriceFallback(features, products);
        model='catalog-comparable-price-fallback';
        source='mysql-comparable-products';
      }
    } else {
      const result=await generateWithProvider([
        {role:'system',content:'Anda adalah asisten katalog LaptopHub. Jawab dalam Bahasa Indonesia. Gunakan hanya konteks katalog yang diberikan. Jangan mengarang harga, stok, spesifikasi, atau ketersediaan. Jika data tidak cukup, katakan demikian. Pertanyaan di luar usaha laptop ditolak dengan sopan. Jangan mengklaim transaksi atau pemesanan telah dibuat.'},
        {role:'user',content:`Konteks katalog (data terkini):\n${JSON.stringify(context)}\n\nPertanyaan: ${question}`}
      ]);
      if(result){answer=result.text;model=result.model;source='provider-model';}
      else {
        const matches=products.filter(p=>`${p.brand} ${p.model} ${p.processor}`.toLowerCase().split(/\s+/).some(w=>w.length>2&&q.includes(w)));
        if(/stok|tersedia|ada\b/.test(q)){
          const inStock=products.filter(p=>p.stock>0);
          answer=`Saat ini terdapat ${inStock.length} model yang stoknya tersedia. ${inStock.slice(0,5).map(p=>`${p.brand} ${p.model} (${p.stock} unit, Rp${Number(p.price).toLocaleString('id-ID')})`).join('; ')}. Silakan konfirmasi stok sebelum pembelian.`;
        } else if(/termurah|murah|budget|harga|berapa/.test(q)){
          const list=(matches.length?matches:products).filter(p=>p.stock>0).sort((a,b)=>Number(a.price)-Number(b.price)).slice(0,5);
          answer=list.length?`Pilihan berdasarkan harga terendah dari katalog saat ini: ${list.map(p=>`${p.brand} ${p.model} — Rp${Number(p.price).toLocaleString('id-ID')} (stok ${p.stock})`).join('; ')}. Pilihan terbaik tetap bergantung pada kebutuhan dan anggaran Anda.`:'Belum ada produk dengan stok tersedia yang sesuai filter tersebut.';
        } else if(matches.length) {
          answer=matches.slice(0,5).map(p=>`${p.brand} ${p.model}: ${p.processor}, RAM ${p.ram_gb} GB, SSD ${p.storage_gb} GB, kondisi ${p.condition}, harga Rp${Number(p.price).toLocaleString('id-ID')}, stok ${p.stock}.`).join('\n');
        } else {
          answer=`Saya dapat membantu mencari produk, membandingkan spesifikasi, harga, dan stok. Katalog saat ini memiliki ${products.length} produk. Coba sebutkan merek, kisaran harga, RAM, atau kebutuhan penggunaan Anda.`;
        }
      }
    }

    // Riwayat chat disimpan untuk pengguna yang login; pengunjung anonim tetap dapat memakai chatbot.
    if (req.user?.id) {
      await db.execute(
        'INSERT INTO ai_history (user_id,kind,prompt,response,model) VALUES (?,?,?,?,?)',
        [req.user.id,'chat',question,answer,model]
      );
    }
    res.json({data:{answer,model,source,contextCount:context.length,notice:'Jawaban katalog dan estimasi ML mengikuti data/model yang tersedia; verifikasi sebelum keputusan pembelian.'}});
  } catch(e) {
    console.error('\n========== LAPTOPHUB ML/CHAT ERROR ==========');
    console.error('[ERROR] Pesan:', e.message);
    console.error('[ERROR] Stack:', e.stack);
    const timeout=e.name==='TimeoutError'||e.name==='AbortError';
    res.status(502).json({
      error:timeout?'Layanan prediksi terlalu lama merespons.':'Layanan prediksi ML/AI gagal diproses.',
      detail:process.env.NODE_ENV==='production'?undefined:e.message
    });
  }
}));

app.get('/api/v1/ai/history', auth, asyncHandler(async (req,res)=>{
  const [data]=await db.execute('SELECT id,kind,prompt,response,model,created_at FROM ai_history WHERE user_id=? ORDER BY id DESC LIMIT 50',[req.user.id]);
  res.json({data});
}));

app.use('/api', (_req,res)=>res.status(404).json({error:'Endpoint API tidak ditemukan.'}));
if (process.env.NODE_ENV === 'production') {
  const dist=path.resolve(__dirname,'../dist'); app.use(express.static(dist)); app.get('*',(req,res)=>res.sendFile(path.join(dist,'index.html')));
}
app.use((err,_req,res,_next)=>{console.error(err); if(err instanceof multer.MulterError && err.code==='LIMIT_FILE_SIZE')return res.status(413).json({error:'Ukuran gambar melebihi batas 5 MB.'}); res.status(500).json({error:err.message?.includes('image')?'Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.':'Terjadi kesalahan pada server. Silakan coba kembali.'});});

initializeDatabase().then(()=>app.listen(PORT,()=>console.log(`LaptopHub API running at http://localhost:${PORT}`))).catch(error=>{
  console.error('Database initialization failed:',error.message);
  process.exit(1);
});
