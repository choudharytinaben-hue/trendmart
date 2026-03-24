import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart, Search, ShoppingCart, User } from "lucide-react";
import { useState } from "react";
import type { View } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCart } from "../hooks/useQueries";

interface HeaderProps {
  onCartClick: () => void;
  onViewChange: (view: View) => void;
}

export default function Header({ onCartClick, onViewChange }: HeaderProps) {
  const { data: cartItems = [] } = useCart();
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity),
    0,
  );
  const isLoggedIn = loginStatus === "success" && identity;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("trendmart-search", { detail: searchQuery }),
    );
  };

  return (
    <header className="bg-white shadow-xs border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onViewChange("storefront")}
            data-ocid="header.link"
            className="text-foreground font-bold text-2xl tracking-tight shrink-0 hover:text-brand-teal transition-colors"
          >
            Trend<span className="text-brand-teal">Mart</span>
          </button>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-xl hidden sm:flex"
          >
            <div className="relative w-full flex">
              <Input
                data-ocid="header.search_input"
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  window.dispatchEvent(
                    new CustomEvent("trendmart-search", {
                      detail: e.target.value,
                    }),
                  );
                }}
                className="rounded-r-none border-r-0 focus-visible:ring-brand-teal"
              />
              <Button
                type="submit"
                size="sm"
                className="rounded-l-none bg-brand-teal hover:bg-brand-teal/90 text-white px-4"
                data-ocid="header.button"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Right icons */}
          <div className="flex items-center gap-1 sm:gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={isLoggedIn ? clear : login}
              data-ocid="header.primary_button"
              className="hidden sm:flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-xs uppercase tracking-wide"
            >
              <User className="h-4 w-4" />
              <span>
                {isLoggedIn
                  ? `${identity.getPrincipal().toString().slice(0, 8)}...`
                  : "Account"}
              </span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              data-ocid="header.secondary_button"
              className="hidden sm:flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-xs uppercase tracking-wide"
            >
              <Heart className="h-4 w-4" />
              <span>Wishlist</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={onCartClick}
              data-ocid="header.open_modal_button"
              className="relative flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-brand-orange text-white border-none">
                  {cartCount}
                </Badge>
              )}
              <span className="hidden sm:inline text-xs uppercase tracking-wide">
                Cart
              </span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
