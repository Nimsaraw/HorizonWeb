import { Link } from "react-router-dom";
import { categories } from "@/data/mockData";
import { Tag, Laptop, Shirt, Home, Dumbbell, Watch } from "lucide-react";

const categoryIcons: Record<string, React.ReactNode> = {
  Electronics: <Laptop className="h-8 w-8" />,
  Fashion: <Shirt className="h-8 w-8" />,
  "Home & Living": <Home className="h-8 w-8" />,
  Sports: <Dumbbell className="h-8 w-8" />,
  Accessories: <Watch className="h-8 w-8" />,
};

const categoryImages: Record<string, string> = {
  Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400",
  Fashion: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400",
  "Home & Living": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=400",
  Sports: "https://images.unsplash.com/photo-1461896836934- voices?w=400",
  Accessories: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
};

export const CategoriesSection = () => {
  return (
    <section className="py-16 bg-muted/50">
      <div className="section-container">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">
            Shop by Category
          </h2>
          <p className="text-muted-foreground">
            Find exactly what you're looking for
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={`/products?category=${category.id}`}
              className="group relative rounded-xl overflow-hidden aspect-square card-hover animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Background */}
              <div className="absolute inset-0 bg-gradient-dark" />
              
              {/* Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4">
                <div className="mb-3 p-3 rounded-full bg-accent/20 group-hover:bg-accent/30 transition-colors">
                  {categoryIcons[category.name] || <Tag className="h-8 w-8" />}
                </div>
                <h3 className="font-semibold text-center text-sm md:text-base">
                  {category.name}
                </h3>
              </div>

              {/* Hover Effect */}
              <div className="absolute inset-0 bg-accent/0 group-hover:bg-accent/10 transition-colors duration-300" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};