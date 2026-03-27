import { Heart, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/data/products";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart, addToWishlist, isInWishlist } = useCart();

  return (
    <div className="group relative bg-card rounded-lg overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300">
      {/* Image */}
      <Link to={`/product/${product.id}`} className="block aspect-square overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = "/products/gold-necklace.svg";
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </Link>

      {/* Badges */}
      <div className="absolute top-3 left-3 flex flex-col gap-1">
        {product.is_new && (
          <Badge className="bg-primary text-primary-foreground text-[10px] tracking-wider uppercase">New</Badge>
        )}
        {product.original_price && (
          <Badge variant="destructive" className="text-[10px] tracking-wider uppercase">
            {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% Off
          </Badge>
        )}
        {!product.in_stock && (
          <Badge variant="secondary" className="text-[10px] tracking-wider uppercase">Sold Out</Badge>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={() => addToWishlist(product)}
        className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
      >
        <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? "fill-primary text-primary" : "text-foreground"}`} />
      </button>

      {/* Info */}
      <div className="p-4 space-y-2">
        <p className="text-xs font-sans uppercase tracking-widest text-muted-foreground">{product.metal_type} · {product.category}</p>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display text-lg font-semibold leading-tight hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className={`h-3 w-3 ${i < Math.floor(product.rating) ? "fill-primary text-primary" : "text-muted"}`} />
          ))}
          <span className="text-xs text-muted-foreground ml-1">({product.review_count})</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="font-display text-lg font-bold">{formatPrice(product.price)}</span>
            {product.original_price && (
              <span className="ml-2 text-sm text-muted-foreground line-through">{formatPrice(product.original_price)}</span>
            )}
          </div>
          <Button
            variant="gold"
            size="icon"
            onClick={() => addToCart(product)}
            disabled={!product.in_stock}
          >
            <ShoppingBag className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
