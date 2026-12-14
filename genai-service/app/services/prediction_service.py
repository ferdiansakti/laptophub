
import joblib
import json
import pandas as pd

from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "best_price_model.joblib"
METADATA_PATH = MODEL_DIR / "model_metadata.json"


class PricePredictionService:

    def __init__(self):
        self.model = joblib.load(MODEL_PATH)

        with open(METADATA_PATH, "r", encoding="utf-8") as file:
            self.metadata = json.load(file)

    def predict(self, features: dict):

        required_features = self.metadata["features"]

        missing = [
            field for field in required_features
            if field not in features
        ]

        if missing:
            raise ValueError(
                f"Fitur berikut belum tersedia: {missing}"
            )

        # Susun input berdasarkan fitur saat training
        input_data = {
            field: features[field]
            for field in required_features
        }

        # Konversi dictionary menjadi DataFrame
        input_df = pd.DataFrame([input_data])

        # Jalankan inference
        prediction = self.model.predict(input_df)[0]

        return {
            "predicted_price": round(float(prediction), 2),
            "currency": "IDR",
            "model": self.metadata["model_name"],
            "metrics": self.metadata["metrics"]
        }