from app.preprocessing.normalizer import normalize_product

def test_normalize_trims_strings_and_numbers():
    product = {
        "brand":" Lenovo ", "model":" ThinkPad T14 ", "processor":" Intel i5 ",
        "ram_gb":"16", "storage_gb":"512", "storage_type":" SSD ", "gpu":" Iris Xe ",
        "screen_inches":"14", "condition":"Bekas", "price":"6250000", "stock":"2"
    }
    result = normalize_product(product)
    assert result["brand"] == "Lenovo"
    assert result["ram_gb"] == 16
    assert result["price"] == 6250000
