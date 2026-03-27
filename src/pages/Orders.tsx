import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { cancelMyOrder, fetchMyOrders, OrderRecord } from "@/lib/api";
import { formatPrice } from "@/data/products";
import { toast } from "sonner";

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await fetchMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Could not load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadOrders();
  }, [user]);

  if (!user) return <Navigate to="/user/login" replace />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10 max-w-4xl">
        <h1 className="font-display text-4xl font-bold mb-8">My Orders</h1>
        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-muted-foreground">You have not placed any orders yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-card rounded-lg p-5 shadow-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">Order #{order.id.slice(-6).toUpperCase()}</p>
                  <p className="text-sm capitalize">{order.status.replaceAll("-", " ")}</p>
                </div>
                <p className="text-sm text-muted-foreground">Payment: Cash on Delivery</p>
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={`${order.id}-${idx}`} className="flex justify-between text-sm">
                      <span>{item.name} x {item.quantity}</span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
                {["pending", "confirmed"].includes(order.status) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        await cancelMyOrder(order.id);
                        toast.success("Order cancelled");
                        await loadOrders();
                      } catch (err: unknown) {
                        toast.error(err instanceof Error ? err.message : "Could not cancel order");
                      }
                    }}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Orders;
