import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { sampleProducts, formatPrice } from "@/data/products";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { Heart, ShoppingBag, Star, Truck, Shield, RefreshCw, Minus, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { fetchProducts } from "@/lib/api";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, addToWishlist, isInWishlist } = useCart();
  const [qty, setQty] = useState(1);
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }

    fetchProducts()
      .then((products) => {
        const found = products?.find((p) => p.id === id);
        if (found) {
          setProduct(found);
        } else {
          const fallback = sampleProducts.find((p) => p.id === id);
          setProduct(fallback || null);
        }
      })
      .catch(() => {
        const fallback = sampleProducts.find((p) => p.id === id);
        setProduct(fallback || null);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Loading product...</h1>
      </div>
      <Footer />
    </div>
  );

  if (!product) return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Product not found</h1>
        <Button variant="gold" className="mt-4" onClick={() => navigate("/collections")}>Browse Collections</Button>
      </div>
      <Footer />
    </div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image */}
          <div className="aspect-square rounded-lg overflow-hidden bg-card shadow-elegant">
            <img
              src={product.images[0]}
              alt={product.name}
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = "/products/gold-necklace.svg";
              }}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="font-sans text-xs uppercase tracking-[0.3em] text-primary">{product.metal_type} · {product.category}</p>
              <h1 className="font-display text-4xl font-bold">{product.name}</h1>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < Math.floor(product.rating) ? "fill-primary text-primary" : "text-muted"}`} />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">{product.rating} ({product.review_count} reviews)</span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold">{formatPrice(product.price)}</span>
              {product.original_price && (
                <>
                  <span className="text-lg text-muted-foreground line-through">{formatPrice(product.original_price)}</span>
                  <Badge variant="destructive" className="text-xs">
                    {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                  </Badge>
                </>
              )}
            </div>

            <p className="font-body text-lg text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
              {product.weight && <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Weight</p><p className="font-semibold">{product.weight}</p></div>}
              {product.purity && <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Purity</p><p className="font-semibold">{product.purity}</p></div>}
              <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Availability</p><p className="font-semibold">{product.in_stock ? "In Stock" : "Out of Stock"}</p></div>
              <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Occasion</p><p className="font-semibold">{product.occasion.join(", ")}</p></div>
            </div>

            {/* Quantity & Actions */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-border rounded-md">
                <Button variant="ghost" size="icon" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="h-4 w-4" /></Button>
                <span className="w-12 text-center font-semibold">{qty}</span>
                <Button variant="ghost" size="icon" onClick={() => setQty(qty + 1)}><Plus className="h-4 w-4" /></Button>
              </div>
              <Button variant="gold" size="lg" className="flex-1" onClick={() => addToCart(product, qty)} disabled={!product.in_stock}>
                <ShoppingBag className="h-4 w-4 mr-2" /> Add to Cart
              </Button>
              <Button variant="outline" size="lg" onClick={() => addToWishlist(product)}>
                <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? "fill-primary text-primary" : ""}`} />
              </Button>
            </div>

            {/* Trust */}
            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                { icon: Truck, label: "Free Delivery" },
                { icon: Shield, label: "Certified" },
                { icon: RefreshCw, label: "Easy Returns" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon className="h-4 w-4 text-primary" /> {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetail;
