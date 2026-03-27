import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { sampleProducts } from "@/data/products";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { fetchProducts } from "@/lib/api";

const FeaturedProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState(sampleProducts);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProducts(data);
      })
      .catch(() => {
        setProducts(sampleProducts);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const featured = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 space-y-3">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-primary">Curated Selection</p>
          <h2 className="font-display text-4xl font-bold">Featured Pieces</h2>
          <p className="font-body text-lg text-muted-foreground max-w-md mx-auto">
            Handpicked masterpieces that define luxury and craftsmanship
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            <div className="col-span-full text-center py-12">Loading...</div>
          ) : featured.length > 0 ? (
            featured.map((product) => <ProductCard key={product.id} product={product} />)
          ) : (
            <div className="col-span-full text-center py-12">No featured products found</div>
          )}
        </div>
        <div className="text-center mt-12">
          <Button variant="outline-gold" size="lg" onClick={() => navigate("/collections")}>
            View All Collections
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
