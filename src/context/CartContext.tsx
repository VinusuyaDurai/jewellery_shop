import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CartItem, Product, WishlistItem } from "@/types";
import { toast } from "sonner";
import {
  fetchWishlist, addWishlistItem, removeWishlistItem,
  fetchCart, addCartItem, updateCartItem, deleteCartItem,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface CartContextType {
  cartItems: CartItem[];
  wishlistItems: WishlistItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const isMongoObjectId = (value: string) => /^[a-fA-F0-9]{24}$/.test(value);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id;

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  // Load cart & wishlist from backend when user logs in
  useEffect(() => {
    if (!userId) {
      setCartItems([]);
      setWishlistItems([]);
      return;
    }

    fetchWishlist(userId)
      .then((data) => {
        if (Array.isArray(data)) {
          setWishlistItems(data.map((p) => ({ id: p.id || crypto.randomUUID(), product: p })));
        }
      })
      .catch(() => {});

    fetchCart(userId)
      .then((data) => {
        if (Array.isArray(data)) {
          setCartItems(
            data.map((item) => ({
              id: item._id || crypto.randomUUID(),
              product: item.product,
              quantity: item.quantity,
            }))
          );
        }
      })
      .catch(() => {});
  }, [userId]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        toast.success("Quantity updated in cart");
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      toast.success("Added to cart");
      return [...prev, { id: crypto.randomUUID(), product, quantity }];
    });

    if (userId) {
      if (isMongoObjectId(product.id)) {
        addCartItem(userId, product.id, quantity).catch(() => toast.error("Cart sync failed"));
      }
    }
  }, [userId]);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
    toast.info("Removed from cart");

    if (userId) {
      if (isMongoObjectId(productId)) {
        deleteCartItem(userId, productId).catch(() => toast.error("Cart sync failed"));
      }
    }
  }, [userId]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );

    if (userId) {
      if (isMongoObjectId(productId)) {
        updateCartItem(userId, productId, quantity).catch(() => toast.error("Cart sync failed"));
      }
    }
  }, [userId]);

  const clearCart = useCallback(() => setCartItems([]), []);

  const addToWishlist = useCallback((product: Product) => {
    setWishlistItems((prev) => {
      if (prev.find((item) => item.product.id === product.id)) {
        toast.info("Already in wishlist");
        return prev;
      }
      toast.success("Added to wishlist");
      return [...prev, { id: crypto.randomUUID(), product }];
    });

    if (userId) {
      if (isMongoObjectId(product.id)) {
        addWishlistItem(userId, product.id).catch(() => toast.error("Wishlist sync failed"));
      }
    }
  }, [userId]);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlistItems((prev) => prev.filter((item) => item.product.id !== productId));
    toast.info("Removed from wishlist");

    if (userId) {
      if (isMongoObjectId(productId)) {
        removeWishlistItem(userId, productId).catch(() => toast.error("Wishlist sync failed"));
      }
    }
  }, [userId]);

  const isInWishlist = useCallback(
    (productId: string) => wishlistItems.some((item) => item.product.id === productId),
    [wishlistItems]
  );

  const cartTotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems, wishlistItems, addToCart, removeFromCart, updateQuantity,
        clearCart, addToWishlist, removeFromWishlist, isInWishlist, cartTotal, cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
