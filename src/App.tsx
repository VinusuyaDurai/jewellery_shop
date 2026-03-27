import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { ReactElement } from "react";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Index from "./pages/Index";
import Collections from "./pages/Collections";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Appointments from "./pages/Appointments";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Orders from "./pages/Orders";
import UserLogin from "./pages/UserLogin";
import UserSignup from "./pages/UserSignup";

const queryClient = new QueryClient();

const AdminRoute = ({ children }: { children: ReactElement }) => {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAdmin) return <Navigate to="/admin/login" replace />;
  return children;
};

const UserRoute = ({ children }: { children: ReactElement }) => {
  const { isUser, loading } = useAuth();
  if (loading) return null;
  if (!isUser) return <Navigate to="/user/login" replace />;
  return children;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Navigate to="/user/cart" replace />} />
              <Route path="/wishlist" element={<Navigate to="/user/wishlist" replace />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/user/login" element={<UserLogin />} />
              <Route path="/user/signup" element={<UserSignup />} />
              <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
              <Route path="/appointments" element={<Navigate to="/user/appointments" replace />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/orders" element={<Navigate to="/user/orders" replace />} />
              <Route path="/user/cart" element={<UserRoute><Cart /></UserRoute>} />
              <Route path="/user/wishlist" element={<UserRoute><Wishlist /></UserRoute>} />
              <Route path="/user/profile" element={<UserRoute><Profile /></UserRoute>} />
              <Route path="/user/appointments" element={<UserRoute><Appointments /></UserRoute>} />
              <Route path="/user/orders" element={<UserRoute><Orders /></UserRoute>} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </CartProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
