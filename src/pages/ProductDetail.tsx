import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductGrid } from "@/components/products/ProductGrid";
import { products, formatPrice } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { 
  ShoppingCart, 
  Heart, 
  Truck, 
  Shield, 
  ArrowLeft,
  Minus,
  Plus,
  Share2
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === parseInt(id || "0"));
  const inWishlist = product ? isInWishlist(product.id) : false;
  const relatedProducts = products
    .filter((p) => p.category.id === product?.category.id && p.id !== product?.id)
    .slice(0, 4);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Product not found</h1>
            <Button asChild>
              <Link to="/products">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Products
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const incrementQty = () => {
    if (quantity < product.qty) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decrementQty = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="section-container py-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-foreground">Products</Link>
            <span>/</span>
            <Link to={`/products?category=${product.category.id}`} className="hover:text-foreground">
              {product.category.name}
            </Link>
            <span>/</span>
            <span className="text-foreground">{product.title}</span>
          </nav>
        </div>

        {/* Product Section */}
        <section className="section-container py-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* Image */}
            <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
              <img
                src={product.images[0]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {product.condition.name === "New" && (
                <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
                  New
                </Badge>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-2">
                  {product.brand.name}
                </p>
                <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
                  {product.title}
                </h1>
                
                <div className="flex items-baseline gap-4 mb-6">
                  <span className="text-3xl font-bold text-foreground">
                    {formatPrice(product.price)}
                  </span>
                </div>

                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {product.description}
                </p>

                {/* Product Meta */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Color:</span>
                    <span className="font-medium">{product.color.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Condition:</span>
                    <span className="font-medium">{product.condition.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Model:</span>
                    <span className="font-medium">{product.model.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">In Stock:</span>
                    <span className={product.qty < 5 ? "text-destructive font-medium" : "font-medium"}>
                      {product.qty} units
                    </span>
                  </div>
                </div>

                {/* Quantity & Add to Cart */}
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center border rounded-lg">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={decrementQty}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={incrementQty}
                      disabled={quantity >= product.qty}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <Button
                    size="lg"
                    className="flex-1 btn-gold"
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>

                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => inWishlist ? removeFromWishlist(product.id) : addToWishlist(product)}
                    className={inWishlist ? "border-accent text-accent" : ""}
                  >
                    <Heart className={cn("h-4 w-4", inWishlist && "fill-current")} />
                  </Button>

                  <Button variant="outline" size="lg">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Delivery Info */}
                <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3 text-sm">
                    <Truck className="h-5 w-5 text-accent" />
                    <span>
                      Delivery: {product.deliveryFeeColombo === 0 
                        ? "Free in Colombo" 
                        : `${formatPrice(product.deliveryFeeColombo)} (Colombo)`
                      }
                      {" / "}
                      {formatPrice(product.deliveryFeeOther)} (Other areas)
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Shield className="h-5 w-5 text-accent" />
                    <span>Secure checkout with buyer protection</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="section-container pb-16">
            <ProductGrid
              products={relatedProducts}
              title="You May Also Like"
              subtitle="Similar products from this category"
            />
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;