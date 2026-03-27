import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { sampleProducts, categories, metalTypes, occasions, formatPrice } from "@/data/products";
import { fetchProducts } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, X } from "lucide-react";

const metalCollectionOptions = [
  { label: "All Collections", value: "all" },
  { label: "Gold Collection", value: "gold" },
  { label: "Silver Collection", value: "silver" },
];

const jewelleryTypeOptions = ["All", "Necklace", "Rings", "Bangles"];

const normalizeCategory = (value: string) =>
  value.toLowerCase().trim().replace(/necklaces?/, "necklace");

const Collections = () => {
  const [searchParams] = useSearchParams();
  const initialMetal = searchParams.get("metal") || "all";
  const isNew = searchParams.get("filter") === "new";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [metal, setMetal] = useState(initialMetal);
  const [occasion, setOccasion] = useState("all");
  const [priceRange, setPriceRange] = useState([0, 600000]);
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState(sampleProducts);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(sampleProducts);
        }
      })
      .catch(() => {
        setProducts(sampleProducts);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    let items = [...products];
    if (isNew) items = items.filter((p) => p.is_new);
    if (search) items = items.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    if (category !== "All") {
      items = items.filter((p) => normalizeCategory(p.category) === normalizeCategory(category));
    }
    if (metal !== "all") items = items.filter((p) => p.metal_type === metal);
    if (occasion !== "all") items = items.filter((p) => p.occasion.includes(occasion));
    items = items.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    switch (sortBy) {
      case "price-low": items.sort((a, b) => a.price - b.price); break;
      case "price-high": items.sort((a, b) => b.price - a.price); break;
      case "rating": items.sort((a, b) => b.rating - a.rating); break;
      case "newest": items.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0)); break;
    }
    return items;
  }, [search, category, metal, occasion, priceRange, sortBy, isNew, products]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-2">
          <h1 className="font-display text-4xl font-bold">{isNew ? "New Arrivals" : "Our Collections"}</h1>
          <p className="text-muted-foreground font-body text-lg">Discover exquisite jewelry crafted with passion</p>
        </div>

        <div className="bg-card rounded-lg p-6 mb-6 shadow-card space-y-5">
          <div>
            <p className="text-xs font-sans uppercase tracking-wider text-muted-foreground mb-3">Metal Collection</p>
            <div className="flex flex-wrap gap-2">
              {metalCollectionOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={metal === option.value ? "gold" : "outline"}
                  size="sm"
                  onClick={() => setMetal(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-sans uppercase tracking-wider text-muted-foreground mb-3">Jewellery Type</p>
            <div className="flex flex-wrap gap-2">
              {jewelleryTypeOptions.map((type) => (
                <Button
                  key={type}
                  variant={category === type ? "gold" : "outline"}
                  size="sm"
                  onClick={() => setCategory(type)}
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search jewelry..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="sm:w-auto">
            <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
          </Button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-card rounded-lg p-6 mb-6 shadow-card animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans text-sm font-semibold uppercase tracking-wider">Filters</h3>
              <Button variant="ghost" size="sm" onClick={() => { setCategory("All"); setMetal("all"); setOccasion("all"); setPriceRange([0, 600000]); }}>
                <X className="h-3 w-3 mr-1" /> Clear All
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs font-sans uppercase tracking-wider text-muted-foreground mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Button key={c} variant={category === c ? "gold" : "outline"} size="sm" onClick={() => setCategory(c)} className="text-xs">
                      {c}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-sans uppercase tracking-wider text-muted-foreground mb-2">Metal Type</p>
                <div className="flex flex-wrap gap-2">
                  {metalTypes.map((m) => (
                    <Button key={m.value} variant={metal === m.value ? "gold" : "outline"} size="sm" onClick={() => setMetal(m.value)} className="text-xs">
                      {m.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-sans uppercase tracking-wider text-muted-foreground mb-2">Occasion</p>
                <Select value={occasion} onValueChange={setOccasion}>
                  <SelectTrigger><SelectValue placeholder="All Occasions" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Occasions</SelectItem>
                    {occasions.map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-xs font-sans uppercase tracking-wider text-muted-foreground mb-2">
                  Price: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                </p>
                <Slider min={0} max={600000} step={5000} value={priceRange} onValueChange={setPriceRange} className="mt-4" />
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-20">
            <p className="font-display text-2xl">Loading products...</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">{filtered.length} products found</p>
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="font-display text-2xl text-muted-foreground">No products found</p>
                <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters</p>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Collections;
