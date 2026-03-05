import { Link } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import { Product } from "@/types";
import { formatPrice } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { cn } from "@/lib/utils";
import React from "react";

interface ProductCardProps {
  product: Product;
  className?: string;
  style?: React.CSSProperties;
}

export const ProductCard = ({ product, className, style }: ProductCardProps) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(product.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div className={cn("group relative", className)} style={style}>
      {/* Image Container */}
      <Link to={`/product/${product.id}`} className="block product-image-container mb-4">
        <img
          src={product.images[0]}
          alt={product.title}
          loading="lazy"
        />
        {/* Badges */}
        {product.condition.name === "New" && (
          <span className="badge-new">New</span>
        )}
        
        {/* Quick Actions Overlay */}
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors duration-300 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
          <Button
            size="icon"
            variant="secondary"
            className="h-10 w-10 rounded-full bg-background/90 hover:bg-background shadow-lg"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className={cn(
              "h-10 w-10 rounded-full shadow-lg",
              inWishlist 
                ? "bg-accent text-accent-foreground hover:bg-accent/90" 
                : "bg-background/90 hover:bg-background"
            )}
            onClick={handleWishlistClick}
          >
            <Heart className={cn("h-4 w-4", inWishlist && "fill-current")} />
          </Button>
        </div>
      </Link>

      {/* Product Info */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground mb-1">
              {product.brand.name}
            </p>
            <Link to={`/product/${product.id}`}>
              <h3 className="font-medium text-sm leading-tight line-clamp-2 group-hover:text-accent transition-colors">
                {product.title}
              </h3>
            </Link>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <p className="font-semibold text-foreground">
            {formatPrice(product.price)}
          </p>
          {product.qty < 5 && product.qty > 0 && (
            <span className="text-xs text-destructive">
              Only {product.qty} left
            </span>
          )}
        </div>
      </div>
    </div>
  );
};