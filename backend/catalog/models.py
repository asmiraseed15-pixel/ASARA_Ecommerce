

from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="categories/", blank=True, null=True)

    parent = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="subcategories"
    )

    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "name"]
        verbose_name_plural = "Categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):

    class Availability(models.TextChoices):
        IN_STOCK = "in_stock", "In Stock"
        OUT_OF_STOCK = "out_of_stock", "Out of Stock"
        PRE_ORDER = "pre_order", "Pre Order"

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products"
    )

    name = models.CharField(max_length=250)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    sku = models.CharField(max_length=100, unique=True)

    brand = models.CharField(max_length=150, blank=True)
    short_description = models.CharField(max_length=300, blank=True)
    description = models.TextField()

    price = models.DecimalField(max_digits=12, decimal_places=2)

    original_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    stock_quantity = models.PositiveIntegerField(default=0)

    availability = models.CharField(
        max_length=20,
        choices=Availability.choices,
        default=Availability.IN_STOCK
    )

    specifications = models.JSONField(default=dict, blank=True)
    warranty = models.CharField(max_length=150, blank=True)
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["category", "is_active"]),
            models.Index(fields=["is_featured", "is_active"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)

        if self.stock_quantity == 0:
            self.availability = self.Availability.OUT_OF_STOCK
        elif self.availability == self.Availability.OUT_OF_STOCK:
            self.availability = self.Availability.IN_STOCK

        super().save(*args, **kwargs)

    @property
    def discount_percentage(self):
        if self.original_price and self.original_price > self.price:
            discount = (
                (self.original_price - self.price)
                / self.original_price
            ) * 100
            return round(discount)
        return 0

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images"
    )

    image = models.ImageField(upload_to="products/")
    alt_text = models.CharField(max_length=250, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order"]

    def __str__(self):
        return f"{self.product.name} - Image"


class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="variants"
    )

    name = models.CharField(max_length=100)
    value = models.CharField(max_length=150)

    additional_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    stock_quantity = models.PositiveIntegerField(default=0)
    sku = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"{self.product.name} - {self.name}: {self.value}"


class ProductVariantImage(models.Model):
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name="images"
    )

    image = models.ImageField(upload_to="variant_images/")
    alt_text = models.CharField(max_length=250, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order"]

    def __str__(self):
        return f"{self.variant} - Image"


# ==========================================
# PRODUCT COLOUR SYSTEM
# ==========================================

class ProductColor(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="colors"
    )

    color_name = models.CharField(max_length=100)

    color_code = models.CharField(
        max_length=7,
        help_text="Hex color code. Example: #70452D"
    )

    stock_quantity = models.PositiveIntegerField(default=0)

    is_available = models.BooleanField(default=True)

    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "color_name"]

        constraints = [
            models.UniqueConstraint(
                fields=["product", "color_name"],
                name="unique_product_color"
            )
        ]

    def __str__(self):
        return f"{self.product.name} - {self.color_name}"


class ProductColorImage(models.Model):
    color = models.ForeignKey(
        ProductColor,
        on_delete=models.CASCADE,
        related_name="images"
    )

    image = models.ImageField(upload_to="product_colors/")

    alt_text = models.CharField(max_length=250, blank=True)

    is_primary = models.BooleanField(default=False)

    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order"]

    def __str__(self):
        return f"{self.color} - Image"
