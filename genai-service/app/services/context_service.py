from pathlib import Path
import pandas as pd

class DataContextService:
    """Load actual CSV exports produced by the LaptopHub Data Science notebook."""
    FILES = [
        "inventory_clean", "transactions_clean", "brand_stock_distribution",
        "price_descriptive_statistics", "most_sold_specifications",
        "stock_by_condition", "correlation_matrix", "model_comparison",
        "business_summary", "business_recommendations",
        "data_quality_audit", "brand_model_audit",
    ]

    def __init__(self, data_dir="data"):
        self.base = Path(data_dir)
        self.frames = {}
        for name in self.FILES:
            path = self.base / f"{name}.csv"
            if path.exists():
                try:
                    self.frames[name] = pd.read_csv(path).fillna("")
                except Exception as exc:
                    self.frames[name] = pd.DataFrame()

    @property
    def has_data(self):
        return any(not frame.empty for frame in self.frames.values())

    def build_context(self, product: dict) -> dict:
        context = {
            "data_notice": "Konteks berasal dari artefak CSV hasil notebook Data Science LaptopHub. Gunakan hanya fakta yang tersedia; jangan mengarang tren, penjualan, atau stok.",
            "product_matches": [],
            "business_findings": [],
            "recommendations": [],
            "brand_stock": [],
            "stock_by_condition": [],
            "similar_sold_specifications": [],
        }
        inventory = self.frames.get("inventory_clean")
        if inventory is not None and not inventory.empty and {"brand", "model"}.issubset(inventory.columns):
            matches = inventory[
                inventory["brand"].astype(str).str.casefold().eq(str(product["brand"]).casefold())
                & inventory["model"].astype(str).str.casefold().eq(str(product["model"]).casefold())
            ]
            if not matches.empty:
                safe_cols = [c for c in ["sku", "brand", "model", "processor", "ram_gb", "storage_gb", "storage_type", "gpu", "screen_inches", "condition", "price", "stock"] if c in matches.columns]
                context["product_matches"] = matches[safe_cols].head(3).to_dict(orient="records")

        for key, frame_name, limit in [
            ("business_findings", "business_summary", 10),
            ("recommendations", "business_recommendations", 8),
            ("brand_stock", "brand_stock_distribution", 9),
            ("stock_by_condition", "stock_by_condition", 10),
        ]:
            frame = self.frames.get(frame_name)
            if frame is not None and not frame.empty:
                context[key] = frame.head(limit).to_dict(orient="records")

        sold = self.frames.get("most_sold_specifications")
        if sold is not None and not sold.empty and "brand_inventory" in sold.columns:
            relevant = sold[sold["brand_inventory"].astype(str).str.casefold().eq(str(product["brand"]).casefold())]
            if not relevant.empty:
                context["similar_sold_specifications"] = relevant.head(3).to_dict(orient="records")
        return context
