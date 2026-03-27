import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";

const Footer = () => (
  <footer className="bg-charcoal text-warm-white">
    <div className="container mx-auto px-4 py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 className="font-display text-2xl font-bold text-gradient-gold mb-4">BALLU JEWELLERY</h3>
          <p className="font-body text-sm text-warm-white/70 leading-relaxed">
            Crafting timeless elegance since 1985. Every piece tells a story of tradition, artistry, and love.
          </p>
        </div>
        <div>
          <h4 className="font-sans text-xs uppercase tracking-widest text-gold mb-4">Quick Links</h4>
          <div className="space-y-2">
            {["Collections", "New Arrivals", "About Us", "Contact"].map((l) => (
              <Link
                key={l}
                to={`/${l.toLowerCase().replace(" ", "-")}`}
                className="block text-sm text-warm-white/60 hover:text-gold transition-colors"
              >
                {l}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-sans text-xs uppercase tracking-widest text-gold mb-4">Customer Service</h4>
          <div className="space-y-2 text-sm text-warm-white/60">
            <p>Shipping and Returns</p>
            <p>Jewelry Care Guide</p>
            <p>Certification</p>
            <p>FAQs</p>
          </div>
        </div>
        <div>
          <h4 className="font-sans text-xs uppercase tracking-widest text-gold mb-4">Contact Us</h4>
          <div className="space-y-3 text-sm text-warm-white/60">
            <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-gold" />+91 98765 43210</p>
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-gold" />info@ballujewellery.com</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" />Jewellers Street, Hyderabad</p>
          </div>
        </div>
      </div>
      <div className="border-t border-warm-white/10 mt-12 pt-8 text-center text-xs text-warm-white/40">
        Copyright 2026 Ballu Jewellery. All rights reserved. BIS Hallmark Certified
      </div>
    </div>
  </footer>
);

export default Footer;
