import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { placeCodOrder } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [fullName, setFullName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const navigate = useNavigate();

  const applyCoupon = () => {
    if (coupon.toUpperCase() === "BALU10") {
      setDiscount(cartTotal * 0.1);
      toast.success("Coupon applied! 10% discount");
    } else {
      toast.error("Invalid coupon code");
    }
  };

  const shipping = useMemo(() => (cartTotal >= 50000 ? 0 : 500), [cartTotal]);
  const finalTotal = Math.max(0, cartTotal - discount) + shipping;

  const handleCheckout = async () => {
    if (!user) {
      toast.error("Please login before placing order");
      navigate("/user/login");
      return;
    }
    if (!fullName || !phone || !addressLine || !city || !pincode) {
      toast.error("Please fill delivery details");
      return;
    }

    setIsPlacingOrder(true);
    try {
      await placeCodOrder({
        fullName,
        phone,
        addressLine,
        city,
        pincode,
        notes,
        items: cartItems.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          image: item.product.images?.[0] || "",
          quantity: item.quantity,
        })),
      });
      clearCart();
      toast.success("Order placed successfully with Cash on Delivery");
      navigate("/user/orders");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not place order");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center space-y-4">
          <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground" />
          <h1 className="font-display text-3xl font-bold">Your Cart is Empty</h1>
          <p className="text-muted-foreground">Explore our collections to find the perfect piece</p>
          <Button variant="gold" size="lg" onClick={() => navigate("/collections")}>Shop Now</Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <h1 className="font-display text-4xl font-bold mb-8">Shopping Cart</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 bg-card rounded-lg p-4 shadow-card">
                <img src={item.product.images[0]} alt={item.product.name} className="w-24 h-24 rounded-md object-cover" />
                <div className="flex-1 space-y-2">
                  <h3 className="font-display font-semibold">{item.product.name}</h3>
                  <p className="text-sm text-muted-foreground">{item.product.metal_type} · {item.product.purity}</p>
                  <p className="font-display font-bold">{formatPrice(item.product.price)}</p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.product.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                  <div className="flex items-center border border-border rounded-md">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-card rounded-lg p-6 shadow-card h-fit space-y-4">
            <h2 className="font-display text-xl font-bold">COD Checkout</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-primary"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            </div>
            <div className="border-t border-border pt-4">
              <div className="flex justify-between font-display text-xl font-bold">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Payment Method: Cash on Delivery (COD)</p>
            </div>

            <div className="flex gap-2">
              <Input placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} className="text-sm" />
              <Button variant="outline" size="sm" onClick={applyCoupon}>Apply</Button>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Address *</Label>
                <Input value={addressLine} onChange={(e) => setAddressLine(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Input value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Pincode *</Label>
                  <Input value={pincode} onChange={(e) => setPincode(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>

            <Button variant="gold" size="lg" className="w-full" onClick={handleCheckout} disabled={isPlacingOrder}>
              {isPlacingOrder ? "Placing Order..." : "Place COD Order"}
            </Button>
            <p className="text-xs text-center text-muted-foreground">Try coupon: BALU10</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
