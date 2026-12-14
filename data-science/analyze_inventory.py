"""Reproducible data-wrangling and EDA pipeline for LaptopHub.

Run: python analyze_inventory.py [path/to/inventory.csv]
Outputs: outputs/clean_inventory.csv, outputs/data_dictionary.csv,
         outputs/brand_distribution.png, outputs/price_distribution.png,
         outputs/summary.json, outputs/business_insights.md
The bundled input is synthetic demo data and must not be presented as actual UMKM data.
"""
from pathlib import Path
import json, sys
import pandas as pd
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent
SOURCE = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'inventory_sample.csv'
OUT = ROOT / 'outputs'
OUT.mkdir(exist_ok=True)
REQUIRED = ['sku','brand','model','processor','ram_gb','storage_gb','storage_type','gpu','screen_inches','condition','price','stock']

def main():
    raw = pd.read_csv(SOURCE)
    missing_columns = sorted(set(REQUIRED) - set(raw.columns))
    if missing_columns:
        raise ValueError(f'Kolom wajib tidak tersedia: {missing_columns}')
    raw_rows = len(raw)
    df = raw.copy()
    # Normalize text and standardize category labels.
    for col in ['sku','brand','model','processor','storage_type','gpu','condition']:
        df[col] = df[col].astype('string').str.strip()
    df['brand'] = df['brand'].str.title()
    df['condition'] = df['condition'].str.title()
    for col in ['ram_gb','storage_gb','screen_inches','price','stock']:
        df[col] = pd.to_numeric(df[col], errors='coerce')
    # Remove duplicate identifiers, retain the first source occurrence.
    duplicate_sku_count = int(df['sku'].duplicated(keep='first').sum())
    df = df.drop_duplicates(subset=['sku'], keep='first')
    # Invalid required values are removed rather than silently imputed.
    invalid = df[REQUIRED].isna().any(axis=1)
    invalid |= (df['price'] < 0) | (df['stock'] < 0) | (df['ram_gb'] <= 0) | (df['storage_gb'] <= 0)
    invalid_count = int(invalid.sum())
    df = df.loc[~invalid].copy()
    df['ram_gb'] = df['ram_gb'].astype(int)
    df['storage_gb'] = df['storage_gb'].astype(int)
    df['price'] = df['price'].astype('int64')
    df['stock'] = df['stock'].astype(int)
    df['available'] = df['stock'] > 0
    df['stock_status'] = df['stock'].map(lambda n: 'Stok habis' if n == 0 else ('Stok menipis' if n <= 2 else 'Tersedia'))
    df['inventory_value_estimate'] = df['price'] * df['stock']
    df.to_csv(OUT / 'clean_inventory.csv', index=False)

    dictionary = pd.DataFrame([
      ('sku','string','ID unik produk','Sumber'),('brand','string','Merek laptop','Sumber'),('model','string','Nama model','Sumber'),
      ('processor','string','Nama prosesor','Sumber'),('ram_gb','integer','Kapasitas RAM dalam GB','Sumber'),('storage_gb','integer','Kapasitas penyimpanan dalam GB','Sumber'),
      ('storage_type','category','Jenis media penyimpanan','Sumber'),('gpu','string','Grafis/GPU','Sumber'),('screen_inches','float','Diagonal layar dalam inci','Sumber'),
      ('condition','category','Kondisi produk Baru/Bekas','Sumber'),('price','integer','Harga jual rupiah per unit','Sumber'),('stock','integer','Jumlah unit tercatat','Sumber'),
      ('available','boolean','True jika stok lebih dari nol','Turunan'),('stock_status','category','Status stok: habis/menipis/tersedia','Turunan'),('inventory_value_estimate','integer','Harga dikali stok; bukan nilai akuntansi','Turunan')
    ], columns=['column','dtype','description','origin'])
    dictionary.to_csv(OUT / 'data_dictionary.csv', index=False)
    by_brand = df.groupby('brand').agg(products=('sku','count'), total_stock=('stock','sum'), average_price=('price','mean')).sort_values('products', ascending=False).reset_index()
    by_condition = df.groupby('condition').size().to_dict()
    price_bins = pd.cut(df['price'], bins=[-1,4_000_000,6_000_000,8_000_000,float('inf')], labels=['< Rp4 jt','Rp4–6 jt','Rp6–8 jt','≥ Rp8 jt'], right=False).value_counts(sort=False).to_dict()
    summary = {
      'source_file': SOURCE.name, 'source_rows': raw_rows, 'clean_rows': len(df),
      'removed_duplicate_sku': duplicate_sku_count, 'removed_invalid_rows': invalid_count,
      'total_products': int(len(df)), 'total_stock': int(df['stock'].sum()),
      'out_of_stock_products': int((df['stock'] == 0).sum()),
      'low_stock_products': int(df['stock'].between(1,2).sum()),
      'average_price': round(float(df['price'].mean()),2) if len(df) else 0,
      'inventory_value_estimate': int(df['inventory_value_estimate'].sum()),
      'brand_distribution': by_brand.to_dict(orient='records'),
      'condition_distribution': {str(k):int(v) for k,v in by_condition.items()},
      'price_distribution': {str(k):int(v) for k,v in price_bins.items()},
      'data_quality_checks': {'unique_sku': bool(df['sku'].is_unique), 'nonnegative_price': bool((df['price'] >= 0).all()), 'nonnegative_stock': bool((df['stock'] >= 0).all())},
      'data_notice': 'If source is inventory_sample.csv, all rows are synthetic demo data, not verified UMKM records.'
    }
    (OUT / 'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
    if len(df):
      plt.figure(figsize=(8,4.5)); by_brand.set_index('brand')['products'].plot(kind='bar'); plt.title('Jumlah Model per Merek'); plt.xlabel('Merek'); plt.ylabel('Jumlah model'); plt.tight_layout(); plt.savefig(OUT/'brand_distribution.png', dpi=150); plt.close()
      plt.figure(figsize=(8,4.5)); df['price'].plot(kind='hist', bins=min(10,max(3,len(df)//2))); plt.title('Distribusi Harga Laptop'); plt.xlabel('Harga (IDR)'); plt.ylabel('Frekuensi'); plt.tight_layout(); plt.savefig(OUT/'price_distribution.png', dpi=150); plt.close()
    insights = [
      f"Dataset sumber memiliki {raw_rows} baris; {len(df)} baris tersisa setelah pembersihan.",
      f"Terdapat {int((df['stock']==0).sum())} produk stok habis dan {int(df['stock'].between(1,2).sum())} produk dengan stok 1–2 unit.",
      f"Merek dengan model terbanyak: {by_brand.iloc[0]['brand']} ({int(by_brand.iloc[0]['products'])} model)." if len(by_brand) else 'Tidak ada data merek untuk dianalisis.',
      f"Rata-rata harga: Rp{df['price'].mean():,.0f}. Nilai inventaris indikatif: Rp{df['inventory_value_estimate'].sum():,.0f} (harga × stok, bukan nilai akuntansi)." if len(df) else 'Tidak ada data harga.'
    ]
    recommendations = [
      'Validasi stok produk yang habis sebelum informasi ketersediaan dikirim ke calon pembeli.',
      'Tinjau produk dengan stok 1–2 unit untuk menentukan apakah perlu pengadaan; keputusan akhir memerlukan data permintaan/penjualan.',
      'Gunakan SKU unik dan pembaruan satu sumber data agar informasi katalog konsisten.',
      'Jangan menyimpulkan tren penjualan atau permintaan dari dataset inventaris yang tidak memuat transaksi historis.'
    ]
    report = '# Ringkasan EDA LaptopHub\n\n## Temuan\n' + '\n'.join(f'- {x}' for x in insights) + '\n\n## Rekomendasi\n' + '\n'.join(f'- {x}' for x in recommendations) + '\n\n## Keterbatasan\n- Analisis hanya menggambarkan snapshot inventaris; tidak memuat data transaksi atau historis.\n- Dataset bawaan merupakan data sintetis untuk demonstrasi, bukan data aktual UMKM.\n- Rekomendasi harus divalidasi dengan pemilik usaha sebelum menjadi keputusan operasional.\n'
    (OUT/'business_insights.md').write_text(report, encoding='utf-8')
    print(f'Berhasil: {len(df)} baris bersih dari {raw_rows} baris. Output: {OUT}')

if __name__ == '__main__': main()
