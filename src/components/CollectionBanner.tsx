import bridalImg from "@/assets/collection-bridal.jpg";
import diamondImg from "@/assets/collection-diamond.jpg";
import silverImg from "@/assets/collection-silver.jpg";
import { Link } from "react-router-dom";

const collections = [
  { name: "Gold Collection", img: bridalImg, link: "/collections?metal=gold" },
  { name: "Diamond Collection", img: diamondImg, link: "/collections?metal=diamond" },
  { name: "Silver Collection", img: silverImg, link: "/collections?metal=silver" },
];

const CollectionBanner = () => (
  <section className="py-20 bg-secondary/30">
    <div className="container mx-auto px-4">
      <div className="text-center mb-12 space-y-3">
        <p className="font-sans text-xs uppercase tracking-[0.3em] text-primary">Explore</p>
        <h2 className="font-display text-4xl font-bold">Shop by Collection</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {collections.map((c) => (
          <Link key={c.name} to={c.link} className="group relative aspect-[4/5] overflow-hidden rounded-lg">
            <img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <h3 className="font-display text-2xl font-bold text-warm-white">{c.name}</h3>
              <p className="font-sans text-xs uppercase tracking-widest text-gold-light mt-1">Explore →</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default CollectionBanner;
