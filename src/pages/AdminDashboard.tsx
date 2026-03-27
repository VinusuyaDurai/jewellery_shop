import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import {
  AppointmentRecord,
  createProduct,
  deleteProduct,
  fetchAdminAppointments,
  fetchAdminOrders,
  fetchProducts,
  OrderRecord,
  ProductPayload,
  updateAppointmentStatus,
  updateOrderStatus,
  updateProduct,
} from "@/lib/api";
import { Product } from "@/types";
import { formatPrice } from "@/data/products";
import { toast } from "sonner";

type Tab = "products" | "orders" | "appointments";

const orderStatuses: OrderRecord["status"][] = [
  "pending",
  "confirmed",
  "processing",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const appointmentStatuses: AppointmentRecord["status"][] = ["pending", "confirmed", "completed", "cancelled"];

const AdminDashboard = () => {
  const { adminUser, isAdmin, signOutAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ProductPayload>({
    name: "",
    description: "",
    price: 0,
    images: [""],
    category: "",
    metal_type: "gold",
    stock_count: 0,
    in_stock: true,
    is_new: false,
    is_featured: false,
    occasion: [],
  });

  const loadProducts = async () => {
    setLoading(true);
    try {
      setProducts(await fetchProducts());
    } catch {
      toast.error("Could not load products");
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      setOrders(await fetchAdminOrders());
    } catch {
      toast.error("Could not load orders");
    } finally {
      setLoading(false);
    }
  };

  const loadAppointments = async () => {
    setLoading(true);
    try {
      setAppointments(await fetchAdminAppointments());
    } catch {
      toast.error("Could not load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === "products") loadProducts();
    if (tab === "orders") loadOrders();
    if (tab === "appointments") loadAppointments();
  }, [tab, isAdmin]);

  if (!adminUser) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10 max-w-6xl space-y-6">
        <div className="bg-card rounded-lg p-6 shadow-elegant flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl font-bold">Ballu Jewellery Admin</h1>
            <p className="text-muted-foreground mt-1">Welcome, {adminUser.name || adminUser.email}</p>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              await signOutAdmin();
              toast.success("Signed out");
            }}
          >
            Sign Out
          </Button>
        </div>

        <div className="flex gap-2">
          <Button variant={tab === "products" ? "gold" : "outline"} onClick={() => setTab("products")}>Products</Button>
          <Button variant={tab === "orders" ? "gold" : "outline"} onClick={() => setTab("orders")}>Orders</Button>
          <Button variant={tab === "appointments" ? "gold" : "outline"} onClick={() => setTab("appointments")}>Appointments</Button>
        </div>

        {tab === "products" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              className="bg-card rounded-lg p-6 shadow-card space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!form.name || !form.price) {
                  toast.error("Product name and price are required");
                  return;
                }
                try {
                  await createProduct({
                    ...form,
                    images: (form.images || []).filter(Boolean),
                    occasion: form.occasion || [],
                  });
                  toast.success("Product added");
                  setForm({
                    name: "",
                    description: "",
                    price: 0,
                    images: [""],
                    category: "",
                    metal_type: "gold",
                    stock_count: 0,
                    in_stock: true,
                    is_new: false,
                    is_featured: false,
                    occasion: [],
                  });
                  await loadProducts();
                } catch (err: unknown) {
                  toast.error(err instanceof Error ? err.message : "Could not create product");
                }
              }}
            >
              <h2 className="font-display text-2xl font-bold">Add New Jewellery</h2>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={form.name || ""} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description || ""} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label>Price</Label>
                  <Input type="number" value={form.price || 0} onChange={(e) => setForm((s) => ({ ...s, price: Number(e.target.value || 0) }))} />
                </div>
                <div className="space-y-2">
                  <Label>Original Price</Label>
                  <Input type="number" value={form.original_price || 0} onChange={(e) => setForm((s) => ({ ...s, original_price: Number(e.target.value || 0) }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input value={form.category || ""} onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Metal Type</Label>
                  <Input value={form.metal_type || "gold"} onChange={(e) => setForm((s) => ({ ...s, metal_type: e.target.value as ProductPayload["metal_type"] }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input
                  value={form.images?.[0] || ""}
                  onChange={(e) => setForm((s) => ({ ...s, images: [e.target.value] }))}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label>Stock Count</Label>
                  <Input type="number" value={form.stock_count || 0} onChange={(e) => setForm((s) => ({ ...s, stock_count: Number(e.target.value || 0) }))} />
                </div>
                <div className="space-y-2">
                  <Label>Occasion (comma separated)</Label>
                  <Input
                    value={(form.occasion || []).join(", ")}
                    onChange={(e) => setForm((s) => ({ ...s, occasion: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))}
                  />
                </div>
              </div>
              <div className="flex gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={Boolean(form.in_stock)} onChange={(e) => setForm((s) => ({ ...s, in_stock: e.target.checked }))} />
                  In Stock
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={Boolean(form.is_new)} onChange={(e) => setForm((s) => ({ ...s, is_new: e.target.checked }))} />
                  New Arrival
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={Boolean(form.is_featured)} onChange={(e) => setForm((s) => ({ ...s, is_featured: e.target.checked }))} />
                  Featured
                </label>
              </div>
              <Button variant="gold" type="submit">Add Product</Button>
            </form>

            <div className="bg-card rounded-lg p-6 shadow-card space-y-3 max-h-[800px] overflow-auto">
              <h2 className="font-display text-2xl font-bold">Products ({products.length})</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                products.map((product) => (
                  <div key={product.id} className="rounded-lg bg-background p-3 border border-border space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{product.name}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            await deleteProduct(product.id);
                            toast.success("Product deleted");
                            await loadProducts();
                          } catch (err: unknown) {
                            toast.error(err instanceof Error ? err.message : "Delete failed");
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">{product.category} · {product.metal_type}</p>
                    <p className="text-sm">{formatPrice(product.price)} | Stock: {product.stock_count}</p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            await updateProduct(product.id, { is_featured: !product.is_featured });
                            await loadProducts();
                          } catch (err: unknown) {
                            toast.error(err instanceof Error ? err.message : "Update failed");
                          }
                        }}
                      >
                        {product.is_featured ? "Unfeature" : "Feature"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            await updateProduct(product.id, { in_stock: !product.in_stock });
                            await loadProducts();
                          } catch (err: unknown) {
                            toast.error(err instanceof Error ? err.message : "Update failed");
                          }
                        }}
                      >
                        {product.in_stock ? "Mark Out of Stock" : "Mark In Stock"}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="bg-card rounded-lg p-6 shadow-card space-y-3">
            <h2 className="font-display text-2xl font-bold">Orders ({orders.length})</h2>
            {loading ? (
              <p>Loading...</p>
            ) : orders.length === 0 ? (
              <p className="text-muted-foreground">No orders yet.</p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="rounded-lg bg-background p-4 border border-border space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">Order #{order.id.slice(-6).toUpperCase()}</p>
                    <p className="text-sm">{order.user && typeof order.user !== "string" ? order.user.email : ""}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    COD · {formatPrice(order.total)} · {order.delivery.city} ({order.delivery.pincode})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {orderStatuses.map((status) => (
                      <Button
                        key={status}
                        variant={order.status === status ? "gold" : "outline"}
                        size="sm"
                        onClick={async () => {
                          try {
                            await updateOrderStatus(order.id, status);
                            toast.success("Order status updated");
                            await loadOrders();
                          } catch (err: unknown) {
                            toast.error(err instanceof Error ? err.message : "Update failed");
                          }
                        }}
                      >
                        {status}
                      </Button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "appointments" && (
          <div className="bg-card rounded-lg p-6 shadow-card space-y-3">
            <h2 className="font-display text-2xl font-bold">Appointments ({appointments.length})</h2>
            {loading ? (
              <p>Loading...</p>
            ) : appointments.length === 0 ? (
              <p className="text-muted-foreground">No appointments yet.</p>
            ) : (
              appointments.map((item) => (
                <div key={item.id} className="rounded-lg bg-background p-4 border border-border space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">
                      {item.type === "video-call" ? "Video Call Consultation" : "Store Visit"} · {item.date} {item.timeSlot}
                    </p>
                    <p className="text-sm">{item.user && typeof item.user !== "string" ? item.user.email : ""}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.name} · {item.phone}</p>
                  {item.notes && <p className="text-sm">{item.notes}</p>}
                  <div className="space-y-2">
                    <Input
                      placeholder="Video call link (for video-call)"
                      value={item.videoCallLink || ""}
                      onChange={(e) =>
                        setAppointments((prev) => prev.map((a) => (a.id === item.id ? { ...a, videoCallLink: e.target.value } : a)))
                      }
                    />
                    <div className="flex flex-wrap gap-2">
                      {appointmentStatuses.map((status) => (
                        <Button
                          key={status}
                          variant={item.status === status ? "gold" : "outline"}
                          size="sm"
                          onClick={async () => {
                            try {
                              await updateAppointmentStatus(item.id, { status, videoCallLink: item.videoCallLink || "" });
                              toast.success("Appointment updated");
                              await loadAppointments();
                            } catch (err: unknown) {
                              toast.error(err instanceof Error ? err.message : "Update failed");
                            }
                          }}
                        >
                          {status}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
