import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import CollectionBanner from "@/components/CollectionBanner";
import Footer from "@/components/Footer";

const Index = () => (
  <div className="min-h-screen">
    <Navbar />
    <HeroSection />
    <FeaturedProducts />
    <CollectionBanner />
    {/* Trust badges */}
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: "BIS Hallmark", sub: "Certified Gold" },
            { label: "Free Shipping", sub: "Orders ₹50,000+" },
            { label: "Lifetime Exchange", sub: "100% Value" },
            { label: "IGI Certified", sub: "Diamonds" },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="font-display text-lg font-bold text-primary">{item.label}</p>
              <p className="text-xs font-sans text-muted-foreground uppercase tracking-wider">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    <Footer />
  </div>
);

export default Index;
