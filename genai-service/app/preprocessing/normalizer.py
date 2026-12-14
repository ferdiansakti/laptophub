def normalize_product(product: dict) -> dict:
    """Normalisasi ringan tanpa mengubah spesifikasi faktual."""
    result = dict(product)
    for key in ("brand", "model", "processor", "storage_type", "gpu", "condition"):
        if isinstance(result.get(key), str):
            result[key] = " ".join(result[key].strip().split())
    result["price"] = int(result["price"])
    result["ram_gb"] = int(result["ram_gb"])
    result["storage_gb"] = int(result["storage_gb"])
    result["stock"] = int(result["stock"])
    result["screen_inches"] = float(result["screen_inches"])
    return result
