import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroBanner from "@/assets/hero-banner.jpg";

export const HeroSection = () => {
  return (
    <section className="relative min-h-[600px] lg:min-h-[700px] overflow-hidden">
      
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroBanner}
          alt="Luxury products"
          className="w-full h-full object-cover object-right"
        />

        {/* Dark Luxury Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1324]/95 via-[#0b1324]/80 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 h-full flex items-center pt-24 lg:pt-32">
        <div className="max-w-xl text-left">
          
          <span className="inline-block text-accent text-sm font-semibold tracking-widest uppercase mb-4">
            Premium Collection
          </span>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Discover{" "}
            <span className="text-gradient-gold">Luxury</span>{" "}
            Like Never Before
          </h1>

          <p className="text-white/80 text-lg mb-8">
            Explore our curated collection of premium products. From designer
            accessories to cutting-edge electronics, find what speaks to you.
          </p>

          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg" className="btn-gold">
              <Link to="/products">
                Shop Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/30 text-brown hover:bg-white/10"
            >
              <Link to="/categories">Browse Categories</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};
