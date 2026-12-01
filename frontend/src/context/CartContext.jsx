


import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);

const BACKEND_URL = "http://127.0.0.1:8000";

// ============================================
// IMAGE HELPERS
// ============================================

function getImageUrl(path) {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  return `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function getBestImage(images = [], fallbackImages = []) {
  const availableImages = images.filter(
    (image) => image?.image
  );

  const primaryImage = availableImages.find(
    (image) => image.is_primary
  );

  const selectedImage =
    primaryImage || availableImages[0];

  if (selectedImage) {
    return getImageUrl(selectedImage.image);
  }

  const fallback = fallbackImages.find(
    (image) => image?.image
  );

  return fallback ? getImageUrl(fallback.image) : "";
}

// ============================================
// CART ITEM CREATOR
// ============================================

function createCartItem(
  product,
  variant = null,
  quantity = 1,
  color = null
) {
  const variantId = variant?.id ?? null;

  const colorId = color?.id ?? null;

  const price =
    Number(product.price || 0) +
    Number(variant?.additional_price || 0);

  const colorImages = color?.images || [];

  const variantImages = variant?.images || [];

  const productImages = product.images || [];

  const image = getBestImage(
    colorImages.length > 0
      ? colorImages
      : variantImages,
    productImages
  );

  const itemKey = `${product.id}-${variantId ?? "default"}-${colorId ?? "default"}`;

  const variantStock = variant
    ? Number(variant.stock_quantity ?? 0)
    : Number(product.stock_quantity ?? 0);

  const colorStock = color
    ? Number(color.stock_quantity ?? 0)
    : variantStock;

  const stock = color
    ? Math.min(variantStock, colorStock)
    : variantStock;

  return {
    key: itemKey,

    productId: product.id,

    variantId,

    colorId,

    name: product.name,

    image,

    variantName: variant
      ? `${variant.name}: ${variant.value}`
      : "",

    colorName: color?.color_name || "",

    colorCode: color?.color_code || "",

    sku: variant?.sku || product.sku || "",

    price,

    quantity: Number(quantity),

    stock,
  };
}

// ============================================
// CART PROVIDER
// ============================================

export function CartProvider({ children }) {

  // ------------------------------------------
  // NORMAL CART
  // ------------------------------------------

  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart =
        JSON.parse(
          localStorage.getItem("asara_cart")
        ) || [];

      return savedCart.map((item) => ({
        ...item,

        colorId: item.colorId ?? null,

        colorName: item.colorName ?? "",

        colorCode: item.colorCode ?? "",

        stock: Number(item.stock ?? 999999),
      }));

    } catch {
      return [];
    }
  });

  // ------------------------------------------
  // BUY NOW - DIRECT PURCHASE ITEM
  // ------------------------------------------

  const [buyNowItem, setBuyNowItem] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("asara_buy_now")
      ) || null;

    } catch {
      return null;
    }
  });

  // ------------------------------------------
  // SAVE CART TO LOCAL STORAGE
  // ------------------------------------------

  useEffect(() => {
    localStorage.setItem(
      "asara_cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // ------------------------------------------
  // SAVE BUY NOW ITEM
  // ------------------------------------------

  useEffect(() => {
    if (buyNowItem) {
      localStorage.setItem(
        "asara_buy_now",
        JSON.stringify(buyNowItem)
      );
    } else {
      localStorage.removeItem("asara_buy_now");
    }
  }, [buyNowItem]);

  // ==========================================
  // ADD TO CART
  // ==========================================

  const addToCart = (
    product,
    variant = null,
    quantity = 1,
    color = null
  ) => {

    if (!product) return;

    const newItem = createCartItem(
      product,
      variant,
      quantity,
      color
    );

    setCartItems((currentItems) => {

      const existing = currentItems.find(
        (item) => item.key === newItem.key
      );

      if (existing) {

        const updatedQuantity =
          Number(existing.quantity) +
          Number(quantity);

        if (updatedQuantity > Number(existing.stock)) {
          return currentItems;
        }

        return currentItems.map((item) =>
          item.key === newItem.key
            ? {
                ...item,

                quantity: updatedQuantity,
              }
            : item
        );
      }

      if (Number(quantity) > Number(newItem.stock)) {
        return currentItems;
      }

      return [
        ...currentItems,
        newItem,
      ];
    });
  };

  // ==========================================
  // BUY NOW
  // Does not modify normal cart
  // ==========================================

  const buyNow = (
    product,
    variant = null,
    quantity = 1,
    color = null
  ) => {

    if (!product) return false;

    const newItem = createCartItem(
      product,
      variant,
      quantity,
      color
    );

    if (
      Number(quantity) < 1 ||
      Number(quantity) > Number(newItem.stock)
    ) {
      return false;
    }

    setBuyNowItem(newItem);

    return true;
  };

  // ==========================================
  // CLEAR BUY NOW
  // ==========================================

  const clearBuyNow = () => {
    setBuyNowItem(null);
  };

  // ==========================================
  // REMOVE CART ITEM
  // ==========================================

  const removeFromCart = (key) => {

    setCartItems((items) =>
      items.filter(
        (item) => item.key !== key
      )
    );
  };

  // ==========================================
  // UPDATE QUANTITY
  // ==========================================

  const updateQuantity = (key, quantity) => {

    const newQuantity = Number(quantity);

    if (
      !Number.isInteger(newQuantity) ||
      newQuantity < 1
    ) {
      return;
    }

    setCartItems((items) =>
      items.map((item) => {

        if (item.key !== key) {
          return item;
        }

        if (newQuantity > Number(item.stock)) {
          return item;
        }

        return {
          ...item,

          quantity: newQuantity,
        };
      })
    );
  };

  // ==========================================
  // CLEAR CART
  // ==========================================

  const clearCart = () => {
    setCartItems([]);
  };

  // ==========================================
  // CART COUNT
  // ==========================================

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  // ==========================================
  // CART TOTAL
  // ==========================================

  const cartTotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  // ==========================================
  // BUY NOW TOTAL
  // ==========================================

  const buyNowTotal = buyNowItem
    ? Number(buyNowItem.price || 0) *
      Number(buyNowItem.quantity || 0)
    : 0;

  // ==========================================
  // CHECKOUT ITEM SOURCE
  // ==========================================

  const checkoutItems = buyNowItem
    ? [buyNowItem]
    : cartItems;

  const checkoutTotal = checkoutItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  // ==========================================
  // PROVIDER
  // ==========================================

  return (
    <CartContext.Provider
      value={{

        // Normal cart
        cartItems,

        cartCount,

        cartTotal,

        addToCart,

        removeFromCart,

        updateQuantity,

        clearCart,

        // Buy Now
        buyNow,

        buyNowItem,

        buyNowTotal,

        clearBuyNow,

        // Checkout
        checkoutItems,

        checkoutTotal,

        isBuyNowCheckout: Boolean(buyNowItem),

      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ============================================
// CUSTOM HOOK
// ============================================

export function useCart() {

  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
