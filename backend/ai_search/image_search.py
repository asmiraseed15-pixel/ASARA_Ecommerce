
import json
from functools import lru_cache
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from transformers import CLIPModel, CLIPProcessor

from django.conf import settings


BASE_DIR = Path(settings.BASE_DIR)
INDEX_DIR = BASE_DIR / "ai_search" / "embeddings"

EMBEDDINGS_FILE = INDEX_DIR / "image_embeddings.npy"
METADATA_FILE = INDEX_DIR / "image_metadata.json"

MODEL_NAME = "openai/clip-vit-base-patch32"

DEVICE = torch.device("cpu")


@lru_cache(maxsize=1)
def load_clip_model():
    """Load CLIP model only once per backend process."""

    processor = CLIPProcessor.from_pretrained(MODEL_NAME)
    model = CLIPModel.from_pretrained(MODEL_NAME)

    model.to(DEVICE)
    model.eval()

    return model, processor


@lru_cache(maxsize=1)
def load_catalogue_index():
    """Load saved catalogue embeddings and metadata."""

    if not EMBEDDINGS_FILE.exists():
        raise FileNotFoundError(
            "Image embeddings not found. Generate the image index first."
        )

    if not METADATA_FILE.exists():
        raise FileNotFoundError(
            "Image metadata not found. Generate the image index first."
        )

    embeddings = np.load(EMBEDDINGS_FILE)

    with open(METADATA_FILE, "r", encoding="utf-8") as file:
        metadata = json.load(file)

    if len(embeddings) != len(metadata):
        raise ValueError("Embedding and metadata counts do not match.")

    return embeddings.astype(np.float32), metadata


def generate_query_embedding(uploaded_image):
    """Convert uploaded image into a normalized CLIP embedding."""

    model, processor = load_clip_model()

    image = Image.open(uploaded_image).convert("RGB")

    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    inputs = {
        key: value.to(DEVICE)
        for key, value in inputs.items()
    }

    with torch.inference_mode():
        features = model.get_image_features(**inputs)

        if hasattr(features, "pooler_output"):
            features = features.pooler_output

        features = features / features.norm(
            p=2,
            dim=-1,
            keepdim=True
        )

    return features.cpu().numpy()[0].astype(np.float32)


def search_similar_products(uploaded_image, top_k=5):
    """
    Find visually similar ASARA catalogue products.

    Results are grouped by product, so multiple matching
    images of the same product do not create duplicate results.
    """

    catalogue_embeddings, metadata = load_catalogue_index()

    query_embedding = generate_query_embedding(uploaded_image)

    # Cosine similarity because all embeddings are normalized.
    similarities = catalogue_embeddings @ query_embedding

    product_matches = {}

    for index, similarity in enumerate(similarities):
        image_metadata = metadata[index]

        for record in image_metadata["records"]:
            product_id = record["product_id"]

            match = {
                "product_id": product_id,
                "product_name": record["product_name"],
                "similarity": round(float(similarity), 4),
                "matched_image": record["image_name"],
                "variant_id": record["variant_id"],
                "variant_name": record["variant_name"],
                "variant_value": record["variant_value"],
                "record_type": record["record_type"],
            }

            existing = product_matches.get(product_id)

            if (
                existing is None
                or match["similarity"] > existing["similarity"]
                or (
                    match["similarity"] == existing["similarity"]
                    and match["variant_id"] is not None
                    and existing["variant_id"] is None
                )
            ):
                product_matches[product_id] = match

    results = sorted(
        product_matches.values(),
        key=lambda item: item["similarity"],
        reverse=True
    )

    return results[:top_k]
