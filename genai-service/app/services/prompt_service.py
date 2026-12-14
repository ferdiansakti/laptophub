import json

def build_prompt(product: dict, context: dict, language="id", tone="professional"):
    lang = "Bahasa Indonesia" if language == "id" else "English"
    tone_map = {
        "professional": "profesional, informatif, dan meyakinkan tanpa hiperbola",
        "friendly": "ramah, mudah dipahami, dan tetap akurat",
        "concise": "ringkas, jelas, dan langsung ke manfaat"
    }
    system = f"""
Anda adalah copywriter produk untuk UMKM penjual laptop LaptopHub.
Tulis dalam {lang} dengan gaya {tone_map[tone]}.
ATURAN WAJIB:
1. Spesifikasi produk pada JSON input adalah sumber kebenaran utama.
2. Jangan menambah fitur, port, daya tahan baterai, berat, garansi, kondisi, atau klaim performa yang tidak diberikan.
3. Jangan mengubah angka spesifikasi dan harga.
4. Data Science hanya menjadi konteks tambahan; jangan menyimpulkan tren penjualan dari data yang tidak mendukungnya.
5. Jika konteks tidak tersedia, jangan mengarang; cukup buat deskripsi dari spesifikasi yang diberikan.
6. Hasil harus cocok untuk katalog UMKM dan tidak berisi markdown.
Kembalikan JSON valid dengan keys: title, description, highlights (array string), target_users (array string).
"""
    user = {
        "product_specification": product,
        "data_science_context": context,
        "instruction": "Buat deskripsi katalog yang menjelaskan spesifikasi dan manfaat yang wajar. Target pengguna hanya boleh berupa rekomendasi yang masuk akal dari spesifikasi, bukan fakta pasti."
    }
    return system, json.dumps(user, ensure_ascii=False)
