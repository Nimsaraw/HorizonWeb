import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Link } from "react-router-dom";
import { categories, products } from "@/data/mockData";
import { Laptop, Shirt, Home, Dumbbell, Watch } from "lucide-react";

const categoryIcons: Record<string, React.ElementType> = {
  Electronics: Laptop,
  Fashion: Shirt,
  "Home & Living": Home,
  Sports: Dumbbell,
  Accessories: Watch,
};

const categoryImages: Record<string, string> = {
  Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600",
  Fashion: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600",
  "Home & Living": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600",
  Sports: "https://images.unsplash.com/photo-1461896836934-d359bd2b5d5c?w=600",
  Accessories: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
};

const Categories = () => {
  // Count products per category
  const getCategoryProductCount = (categoryName: string) => {
    return products.filter((p) => p.category.name === categoryName).length;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-primary py-16">
          <div className="section-container text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Shop by <span className="text-accent">Category</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Explore our curated collections across different categories. 
              Find exactly what you're looking for.
            </p>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="section-container py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => {
              const Icon = categoryIcons[category.name] || Watch;
              const productCount = getCategoryProductCount(category.name);

              return (
                <Link
                  key={category.id}
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                  className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-muted"
                >
                  {/* Background Image */}
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{
                      backgroundImage: `url(${categoryImages[category.name] || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600"})`,
                    }}
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  
                  {/* Content */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-end">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-lg bg-accent/20 backdrop-blur-sm">
                        <Icon className="h-5 w-5 text-accent" />
                      </div>
                      <span className="text-white/70 text-sm">
                        {productCount} {productCount === 1 ? "Product" : "Products"}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white group-hover:text-accent transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-white/60 text-sm mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      Explore collection →
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Brands */}
        <section className="bg-muted/30 py-16">
          <div className="section-container text-center">
            <h2 className="font-display text-3xl font-bold mb-4">Featured Brands</h2>
            <p className="text-muted-foreground mb-12 max-w-xl mx-auto">
              We partner with the world's leading brands to bring you authentic, premium products.
            </p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              {["Apple", "Samsung", "Nike", "Gucci", "Rolex"].map((brand) => (
                <Link
                  key={brand}
                  to={`/products?brand=${encodeURIComponent(brand)}`}
                  className="text-2xl font-display font-bold text-muted-foreground/50 hover:text-accent transition-colors"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Categories;
