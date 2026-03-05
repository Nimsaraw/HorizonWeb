import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Trash2, ShoppingCart, Heart, ArrowRight } from "lucide-react";

const Wishlist = () => {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (product: typeof items[0]) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center py-16 px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-2">Your Wishlist is Empty</h1>
            <p className="text-muted-foreground mb-8 max-w-md">
              Save items you love by clicking the heart icon on any product.
            </p>
            <Button asChild className="btn-gold">
              <Link to="/products">
                Browse Products
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <div className="bg-muted/50 py-8">
          <div className="section-container">
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
              My Wishlist
            </h1>
            <p className="text-muted-foreground">
              {items.length} {items.length === 1 ? "item" : "items"} saved
            </p>
          </div>
        </div>

        <div className="section-container py-8">
          <div className="grid gap-6">
            {items.map((product) => (
              <div
                key={product.id}
                className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border bg-card"
              >
                {/* Product Image */}
                <Link
                  to={`/product/${product.id}`}
                  className="w-full sm:w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-muted"
                >
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </Link>

                {/* Product Details */}
                <div className="flex-1 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">
                      {product.brand.name}
                    </p>
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-medium hover:text-accent transition-colors">
                        {product.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {product.description}
                    </p>
                    <p className="font-semibold text-lg mt-2">
                      {formatPrice(product.price)}
                    </p>
                    {product.qty > 0 ? (
                      <p className="text-xs text-green-600 mt-1">In Stock</p>
                    ) : (
                      <p className="text-xs text-destructive mt-1">Out of Stock</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col gap-2 sm:justify-center">
                    <Button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.qty === 0}
                      className="flex-1 sm:flex-none btn-gold"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => removeFromWishlist(product.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Clear Wishlist */}
          <div className="mt-8 pt-6 border-t flex justify-end">
            <Button variant="outline" onClick={clearWishlist}>
              Clear Wishlist
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
