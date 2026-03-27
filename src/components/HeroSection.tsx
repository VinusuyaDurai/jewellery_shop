import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import heroImg from "@/assets/hero-jewelry.jpg";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
      <img src={heroImg} alt="Ballu Jewellery luxury collection" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
        <div className="max-w-xl space-y-6 animate-fade-in">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-gold-light">Since 1985</p>
          <h1 className="font-display text-5xl md:text-7xl font-bold text-warm-white leading-[1.1]">
            Timeless <br />
            <span className="text-gradient-gold">Elegance</span>
          </h1>
          <p className="font-body text-lg text-warm-white/80 max-w-md">
            Discover our handcrafted collection of gold, diamond, and silver jewelry where tradition meets modern artistry.
          </p>
          <div className="flex gap-4 pt-2">
            <Button variant="hero" size="xl" onClick={() => navigate("/collections")}>
              Shop Collection
            </Button>
            <Button
              variant="outline-gold"
              size="xl"
              onClick={() => navigate("/appointments")}
              className="border-gold-light text-warm-white hover:bg-gold hover:text-charcoal"
            >
              Book Appointment
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
