
import hashlib
import json
import logging
from pathlib import Path

import numpy as np
import torch
from PIL import Image, ImageFile
from transformers import CLIPModel, CLIPProcessor
from django.conf import settings

from catalog.models import ProductImage, ProductVariantImage

logger = logging.getLogger(__name__)

ImageFile.LOAD_TRUNCATED_IMAGES = True

BASE_DIR = Path(settings.BASE_DIR)
INDEX_DIR = BASE_DIR / "ai_search" / "embeddings"

EMBEDDINGS_FILE = INDEX_DIR / "image_embeddings.npy"
METADATA_FILE = INDEX_DIR / "image_metadata.json"

MODEL_NAME = "openai/clip-vit-base-patch32"


def get_image_records():
    """Retrieve catalogue images without modifying database records."""

    records = []

    product_images = (
        ProductImage.objects
        .select_related("product")
        .filter(product__is_active=True)
    )

    for item in product_images:
        if item.image and item.image.path:
            records.append({
                "record_type": "product",
                "record_id": item.id,
                "product_id": item.product_id,
                "product_name": item.product.name,
                "variant_id": None,
                "variant_name": None,
                "variant_value": None,
                "image_path": item.image.path,
                "image_name": item.image.name,
            })

    variant_images = (
        ProductVariantImage.objects
        .select_related("variant__product")
        .filter(variant__product__is_active=True)
    )

    for item in variant_images:
        if item.image and item.image.path:
            records.append({
                "record_type": "variant",
                "record_id": item.id,
                "product_id": item.variant.product_id,
                "product_name": item.variant.product.name,
                "variant_id": item.variant_id,
                "variant_name": item.variant.name,
                "variant_value": item.variant.value,
                "image_path": item.image.path,
                "image_name": item.image.name,
            })

    return records


def get_file_hash(file_path):
    """Generate SHA256 hash for duplicate image detection."""

    sha256 = hashlib.sha256()

    with open(file_path, "rb") as image_file:
        for chunk in iter(lambda: image_file.read(1024 * 1024), b""):
            sha256.update(chunk)

    return sha256.hexdigest()


def generate_image_index():
    """Generate normalized CLIP embeddings for unique catalogue images."""

    INDEX_DIR.mkdir(parents=True, exist_ok=True)

    records = get_image_records()

    print(f"\nTotal database image records: {len(records)}")

    if not records:
        raise RuntimeError("No active catalogue images were found.")

    unique_images = {}
    image_hashes = {}

    for record in records:
        image_path = Path(record["image_path"])

        if not image_path.is_file():
            logger.warning("Image file missing: %s", image_path)
            continue

        try:
            image_hash = get_file_hash(image_path)
            image_hashes[record["image_name"]] = image_hash

            if image_hash not in unique_images:
                unique_images[image_hash] = {
                    "image_path": str(image_path),
                    "records": [],
                }

            unique_images[image_hash]["records"].append(record)

        except OSError:
            logger.exception("Could not read image: %s", image_path)

    print(f"Unique image contents: {len(unique_images)}")
    print(f"Duplicate image contents: {len(records) - len(unique_images)}")

    if not unique_images:
        raise RuntimeError("No readable catalogue images were found.")

    print("\nLoading CLIP model...")

    device = torch.device("cpu")

    processor = CLIPProcessor.from_pretrained(MODEL_NAME)
    model = CLIPModel.from_pretrained(MODEL_NAME)

    model.to(device)
    model.eval()

    print("CLIP model loaded successfully.")
    print("\nGenerating image embeddings...\n")

    embeddings = []
    metadata = []

    unique_items = list(unique_images.items())

    for index, (image_hash, image_info) in enumerate(unique_items, start=1):
        try:
            with Image.open(image_info["image_path"]) as source:
                image = source.convert("RGB")

            inputs = processor(
                images=image,
                return_tensors="pt"
            )

            inputs = {
                key: value.to(device)
                for key, value in inputs.items()
            }

            with torch.inference_mode():
                image_features = model.get_image_features(**inputs)

                if hasattr(image_features, "pooler_output"):
                    image_features = image_features.pooler_output

                image_features = image_features / image_features.norm(
                    p=2,
                    dim=-1,
                    keepdim=True
                )

            embedding = image_features.cpu().numpy()[0]

            embeddings.append(embedding)

            metadata.append({
                "image_hash": image_hash,
                "image_path": image_info["image_path"],
                "records": image_info["records"],
            })

            print(
                f"[{index}/{len(unique_items)}] "
                f"Processed: {image_info['records'][0]['image_name']}"
            )

        except Exception:
            logger.exception(
                "Embedding failed for: %s",
                image_info["image_path"]
            )

    if not embeddings:
        raise RuntimeError("No embeddings could be generated.")

    embedding_array = np.asarray(embeddings, dtype=np.float32)

    np.save(EMBEDDINGS_FILE, embedding_array)

    with open(METADATA_FILE, "w", encoding="utf-8") as metadata_file:
        json.dump(
            metadata,
            metadata_file,
            indent=2,
            ensure_ascii=False
        )

    print("\n========== IMAGE INDEX COMPLETE ==========")
    print(f"Total database records : {len(records)}")
    print(f"Unique image contents  : {len(unique_images)}")
    print(f"Successful embeddings  : {len(embeddings)}")
    print(f"Embedding dimensions   : {embedding_array.shape}")
    print(f"Embeddings saved       : {EMBEDDINGS_FILE}")
    print(f"Metadata saved         : {METADATA_FILE}")
    print("==========================================\n")

    return embedding_array, metadata
