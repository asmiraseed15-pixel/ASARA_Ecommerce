

import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import App from "./App";

// SHOP PAGES
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

// ORDER PAGES
import MyOrders from "./pages/MyOrders";
import OrderTracking from "./pages/OrderTracking";

// AUTH PAGES
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOTP from "./pages/VerifyOTP";

// BRAND PAGES
import About from "./pages/About";
import Offers from "./pages/Offers";
import Contact from "./pages/Contact";

// BLOG PAGES
import Blogs from "./pages/Blogs";
import BlogDetails from "./pages/BlogDetails";

// CUSTOMER REVIEWS
import Testimonials from "./pages/Testimonials";


/* =========================================
   PROTECTED ROUTE
========================================= */

function ProtectedRoute({ children }) {
  const location = useLocation();

  const accessToken = localStorage.getItem("asara_access_token");

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}


/* =========================================
   APP ROUTER
========================================= */

export default function AppRouter() {
  return (
    <Routes>

      {/* HOME */}
      <Route path="/" element={<App />} />

      {/* BRAND */}
      <Route path="/about" element={<About />} />
      <Route path="/offers" element={<Offers />} />
      <Route path="/contact" element={<Contact />} />

      {/* BLOGS */}
      <Route path="/blogs" element={<Blogs />} />
      <Route path="/blogs/:slug" element={<BlogDetails />} />

      {/* TESTIMONIALS */}
      <Route path="/testimonials" element={<Testimonials />} />

      {/* SHOPPING */}
      <Route path="/shop" element={<Shop />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/cart" element={<Cart />} />

      {/* CHECKOUT */}
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      {/* MY ORDERS */}
      <Route
        path="/my-orders"
        element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        }
      />

      {/* INDIVIDUAL ORDER TRACKING */}
      <Route
        path="/track-order/:orderNumber"
        element={
          <ProtectedRoute>
            <OrderTracking />
          </ProtectedRoute>
        }
      />

      {/* AUTHENTICATION */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />

      {/* INVALID URL */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
