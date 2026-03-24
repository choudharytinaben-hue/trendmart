import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddToCart } from "../hooks/useQueries";

interface ProductCardProps {
  product: Product;
  index: number;
  onCartOpen?: () => void;
}

const STAR_RATINGS: Record<string, number> = {};
function getStarRating(id: string): number {
  if (!STAR_RATINGS[id]) {
    STAR_RATINGS[id] = 3.5 + Math.random() * 1.5;
  }
  return STAR_RATINGS[id];
}

export default function ProductCard({
  product,
  index,
  onCartOpen,
}: ProductCardProps) {
  const { mutate: addToCart, isPending } = useAddToCart();
  const { loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success";
  const isOutOfStock = Number(product.stock) === 0;
  const rating = getStarRating(product.id.toString());

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      toast.info("Please log in to add items to your cart", {
        action: { label: "Login", onClick: login },
      });
      return;
    }
    addToCart(
      { productId: product.id, quantity: BigInt(1) },
      {
        onSuccess: () => {
          toast.success(`${product.name} added to cart!`, {
            action: { label: "View Cart", onClick: () => onCartOpen?.() },
          });
        },
        onError: () => toast.error("Failed to add to cart"),
      },
    );
  };

  return (
    <div
      data-ocid={`product.item.${index}`}
      className="bg-white rounded-xl shadow-card overflow-hidden group hover:shadow-panel transition-shadow duration-200 flex flex-col"
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-brand-canvas aspect-square">
        <img
          src={
            product.imageUrl ||
            `https://picsum.photos/seed/${product.id}/300/300`
          }
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${product.id}/300/300`;
          }}
        />
        <button
          type="button"
          className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 hover:bg-white shadow-xs transition-colors"
          aria-label="Add to wishlist"
        >
          <Heart className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <Badge variant="secondary" className="text-xs font-semibold">
              Out of Stock
            </Badge>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <Badge
          variant="outline"
          className="self-start text-xs text-brand-teal border-brand-teal/30 mb-2"
        >
          {product.category}
        </Badge>
        <h3 className="font-semibold text-sm text-foreground mb-1 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-xs mb-2 line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Stars */}
        <div className="flex items-center gap-1 mb-3">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`h-3 w-3 ${s <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-border"}`}
            />
          ))}
          <span className="text-xs text-muted-foreground ml-1">
            {rating.toFixed(1)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 mt-auto">
          <span className="font-bold text-base text-foreground">
            ${product.price.toFixed(2)}
          </span>
          <Button
            size="sm"
            disabled={isOutOfStock || isPending}
            onClick={handleAddToCart}
            data-ocid={`product.button.${index}`}
            className="bg-brand-teal hover:bg-brand-teal/90 text-white text-xs uppercase tracking-wide font-semibold disabled:opacity-50"
          >
            {isPending ? (
              <span className="flex items-center gap-1">
                <span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Adding...
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <ShoppingCart className="h-3 w-3" />
                Add
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
