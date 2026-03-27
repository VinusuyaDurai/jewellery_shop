import { Product } from "@/types";

const API_URL = import.meta.env.VITE_API_URL || "";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
}

interface AuthResponse {
  token: string;
  user: AuthUser;
}

interface CurrentUserResponse {
  user: AuthUser;
}

interface ForgotPasswordResponse {
  message: string;
  resetCode?: string;
}

interface ResetPasswordResponse {
  message: string;
}

export interface AppointmentRecord {
  id: string;
  _id?: string;
  user?: string | { _id: string; name: string; email: string };
  type: "store-visit" | "video-call";
  date: string;
  timeSlot: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  videoCallLink?: string;
  createdAt?: string;
}

export interface OrderItemRecord {
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  _id?: string;
  user?: string | { _id: string; name: string; email: string };
  items: OrderItemRecord[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: "COD";
  status: "pending" | "confirmed" | "processing" | "out-for-delivery" | "delivered" | "cancelled";
  delivery: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    pincode: string;
    notes?: string;
  };
  createdAt?: string;
}

export interface ProductPayload {
  name: string;
  description?: string;
  price: number;
  original_price?: number;
  images?: string[];
  category?: string;
  metal_type?: "gold" | "diamond" | "silver" | "platinum" | "rose-gold";
  occasion?: string[];
  weight?: string;
  purity?: string;
  in_stock?: boolean;
  stock_count?: number;
  is_new?: boolean;
  is_featured?: boolean;
}

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type AuthRole = "user" | "admin" | "none";

const USER_TOKEN_STORAGE_KEY = "userToken";
const ADMIN_TOKEN_STORAGE_KEY = "adminToken";

function getAuthToken(role: AuthRole) {
  if (role === "none") {
    return "";
  }
  if (role === "admin") {
    return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || "";
  }
  return localStorage.getItem(USER_TOKEN_STORAGE_KEY) || "";
}

function normalizeProduct(input: Record<string, unknown>): Product {
  const id = String(input.id || input._id || "");
  return {
    id,
    name: String(input.name || ""),
    description: String(input.description || ""),
    price: Number(input.price || 0),
    original_price: input.original_price ? Number(input.original_price) : undefined,
    images: Array.isArray(input.images) ? (input.images as string[]) : [],
    category: String(input.category || ""),
    metal_type: (String(input.metal_type || "gold") as Product["metal_type"]),
    occasion: Array.isArray(input.occasion) ? (input.occasion as string[]) : [],
    weight: input.weight ? String(input.weight) : undefined,
    purity: input.purity ? String(input.purity) : undefined,
    in_stock: Boolean(input.in_stock),
    stock_count: Number(input.stock_count || 0),
    rating: Number(input.rating || 0),
    review_count: Number(input.review_count || 0),
    is_new: Boolean(input.is_new),
    is_featured: Boolean(input.is_featured),
  };
}

async function request<T>(
  path: string,
  method: HttpMethod = "GET",
  body?: unknown,
  authToken?: string,
  authRole: AuthRole = "none"
): Promise<T> {
  const token = authToken ?? getAuthToken(authRole);
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err: unknown) {
    throw new Error("Unable to reach server. Please make sure backend is running.");
  }

  const raw = await response.text();
  let data: unknown = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = { message: raw };
    }
  }

  if (!response.ok) {
    const message =
      typeof data === "object" && data && "message" in data
        ? String((data as { message?: unknown }).message || "")
        : "";
    throw new Error(message || `Request failed (${response.status})`);
  }
  return (data ?? ({} as T)) as T;
}

export const signUpApi = (name: string, email: string, password: string) =>
  request<AuthResponse>("/api/auth/signup", "POST", { name, email, password }, undefined, "none");

export const signInApi = (email: string, password: string) =>
  request<AuthResponse>("/api/auth/login", "POST", { email, password }, undefined, "none");

export const adminSignInApi = (email: string, password: string) =>
  request<AuthResponse>("/api/auth/admin/login", "POST", { email, password }, undefined, "none");

export const adminSignUpApi = (name: string, email: string, password: string, adminKey: string) =>
  request<AuthResponse>("/api/auth/admin/signup", "POST", { name, email, password, adminKey }, undefined, "none");

export const forgotPasswordApi = (email: string, role: "user" | "admin") =>
  request<ForgotPasswordResponse>("/api/auth/forgot-password", "POST", { email, role }, undefined, "none");

export const resetPasswordApi = (email: string, resetCode: string, newPassword: string, role: "user" | "admin") =>
  request<ResetPasswordResponse>("/api/auth/reset-password", "POST", { email, resetCode, newPassword, role }, undefined, "none");

export const getCurrentUserApi = (token?: string) =>
  request<CurrentUserResponse>("/api/auth/me", "GET", undefined, token, "none");

export const fetchProducts = async (): Promise<Product[]> => {
  const data = await request<Record<string, unknown>[]>("/api/products", "GET", undefined, undefined, "none");
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
};

export const createProduct = async (payload: ProductPayload): Promise<Product> => {
  const data = await request<Record<string, unknown>>("/api/products", "POST", payload, undefined, "admin");
  return normalizeProduct(data);
};

export const updateProduct = async (productId: string, payload: Partial<ProductPayload>): Promise<Product> => {
  const data = await request<Record<string, unknown>>(`/api/products/${productId}`, "PUT", payload, undefined, "admin");
  return normalizeProduct(data);
};

export const deleteProduct = (productId: string) => request<{ success: boolean }>(`/api/products/${productId}`, "DELETE", undefined, undefined, "admin");

export const fetchWishlist = async (userId: string): Promise<Product[]> => {
  const data = await request<Record<string, unknown>[]>(`/api/wishlist/${userId}`, "GET", undefined, undefined, "user");
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
};

export const addWishlistItem = (userId: string, productId: string) =>
  request(`/api/wishlist/${userId}`, "POST", { productId }, undefined, "user");

export const removeWishlistItem = (userId: string, productId: string) =>
  request(`/api/wishlist/${userId}/${productId}`, "DELETE", undefined, undefined, "user");

export const fetchCart = async (
  userId: string
): Promise<Array<{ _id?: string; product: Product; quantity: number }>> => {
  const data = await request<Array<{ _id?: string; product: Record<string, unknown>; quantity: number }>>(
    `/api/cart/${userId}`,
    "GET",
    undefined,
    undefined,
    "user"
  );
  return Array.isArray(data)
    ? data.map((item) => ({
      _id: item._id,
      quantity: Number(item.quantity || 1),
      product: normalizeProduct(item.product || {}),
    }))
    : [];
};

export const addCartItem = (userId: string, productId: string, quantity = 1) =>
  request(`/api/cart/${userId}`, "POST", { productId, quantity }, undefined, "user");

export const updateCartItem = (userId: string, productId: string, quantity: number) =>
  request(`/api/cart/${userId}`, "PUT", { productId, quantity }, undefined, "user");

export const deleteCartItem = (userId: string, productId: string) =>
  request(`/api/cart/${userId}/${productId}`, "DELETE", undefined, undefined, "user");

export const createAppointment = (payload: {
  type: "store-visit" | "video-call";
  date: string;
  timeSlot: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}) => request<AppointmentRecord>("/api/appointments", "POST", payload, undefined, "user");

export const fetchMyAppointments = () => request<AppointmentRecord[]>("/api/appointments/my", "GET", undefined, undefined, "user");

export const fetchAdminAppointments = () => request<AppointmentRecord[]>("/api/appointments/admin", "GET", undefined, undefined, "admin");

export const updateAppointmentStatus = (appointmentId: string, payload: { status: AppointmentRecord["status"]; videoCallLink?: string }) =>
  request<AppointmentRecord>(`/api/appointments/${appointmentId}/status`, "PUT", payload, undefined, "admin");

export const placeCodOrder = (payload: {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  pincode: string;
  notes?: string;
  items?: Array<{
    productId?: string;
    name: string;
    price: number;
    image?: string;
    quantity: number;
  }>;
}) => request<OrderRecord>("/api/orders/checkout", "POST", payload, undefined, "user");

export const fetchMyOrders = () => request<OrderRecord[]>("/api/orders/my", "GET", undefined, undefined, "user");

export const cancelMyOrder = (orderId: string) => request<OrderRecord>(`/api/orders/${orderId}/cancel`, "PUT", undefined, undefined, "user");

export const fetchAdminOrders = () => request<OrderRecord[]>("/api/orders/admin", "GET", undefined, undefined, "admin");

export const updateOrderStatus = (orderId: string, status: OrderRecord["status"]) =>
  request<OrderRecord>(`/api/orders/${orderId}/status`, "PUT", { status }, undefined, "admin");
