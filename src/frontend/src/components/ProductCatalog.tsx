import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Product } from "../backend.d";
import { useAllProducts, useCategories } from "../hooks/useQueries";
import ProductCard from "./ProductCard";

interface ProductCatalogProps {
  onCartOpen: () => void;
}

export default function ProductCatalog({ onCartOpen }: ProductCatalogProps) {
  const { data: allProducts = [], isLoading: productsLoading } =
    useAllProducts();
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const handler = (e: Event) => {
      setSearchQuery((e as CustomEvent).detail as string);
    };
    window.addEventListener("trendmart-search", handler);
    return () => window.removeEventListener("trendmart-search", handler);
  }, []);

  const allCategories = ["All", ...categories];

  const filteredProducts: Product[] = allProducts.filter((p) => {
    const matchCategory =
      activeCategory === "All" || p.category === activeCategory;
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const isLoading = productsLoading || categoriesLoading;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Product Catalog
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Explore our curated collection
          </p>
        </div>
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              window.dispatchEvent(
                new CustomEvent("trendmart-search", { detail: "" }),
              );
            }}
            className="text-xs text-brand-teal hover:underline"
          >
            Clear search: &ldquo;{searchQuery}&rdquo;
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div
        className="flex gap-2 overflow-x-auto mb-6 pb-1"
        data-ocid="catalog.tab"
      >
        {isLoading
          ? ["s1", "s2", "s3", "s4", "s5"].map((k) => (
              <Skeleton key={k} className="h-9 w-24 rounded-full" />
            ))
          : allCategories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setActiveCategory(cat)}
                data-ocid={`catalog.${cat.toLowerCase()}.tab`}
                className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wide whitespace-nowrap transition-all border
                  ${
                    activeCategory === cat
                      ? "bg-brand-teal text-white border-brand-teal shadow-sm"
                      : "bg-white text-muted-foreground border-border hover:border-brand-teal hover:text-brand-teal"
                  }`}
              >
                {cat}
              </button>
            ))}
      </div>

      {/* Product grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"].map((k) => (
            <div
              key={k}
              className="bg-white rounded-xl overflow-hidden"
              data-ocid="product.loading_state"
            >
              <Skeleton className="aspect-square w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16" data-ocid="product.empty_state">
          <p className="text-muted-foreground text-lg">No products found</p>
          <p className="text-muted-foreground text-sm mt-1">
            Try a different category or search term
          </p>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {filteredProducts.map((product, i) => (
            <motion.div
              key={product.id.toString()}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <ProductCard
                product={product}
                index={i + 1}
                onCartOpen={onCartOpen}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
