import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, ShoppingBag, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend";
import { useCart } from "../context/CartContext";
import { useCategories, useProducts } from "../hooks/useQueries";
import { formatRupees } from "../lib/formatters";

const skeletonKeys = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function ShopPage() {
  const { data: products = [], isLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const { addItem, setCartOpen, totalItems } = useCart();
  const [activeCategory, setActiveCategory] = useState("All");

  const allCategories = ["All", ...categories];
  const filtered =
    activeCategory === "All"
      ? products.filter((p) => p.isActive)
      : products.filter((p) => p.isActive && p.category === activeCategory);

  const handleAdd = (product: Product) => {
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Shop Groceries</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {filtered.length} products available
          </p>
        </div>
        <Button
          onClick={() => setCartOpen(true)}
          className="bg-primary text-primary-foreground gap-2"
          data-ocid="shop.cart_toggle_button"
        >
          <ShoppingCart className="w-4 h-4" />
          Cart{" "}
          {totalItems > 0 && (
            <Badge className="bg-white text-primary ml-0.5 px-1.5">
              {totalItems}
            </Badge>
          )}
        </Button>
      </div>

      <Tabs
        value={activeCategory}
        onValueChange={setActiveCategory}
        className="mb-6"
      >
        <TabsList className="flex-wrap h-auto gap-1 bg-secondary/50 p-1">
          {allCategories.map((cat, i) => (
            <TabsTrigger
              key={cat}
              value={cat}
              data-ocid={`shop.category_tab.${i + 1}`}
              className="text-sm"
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          data-ocid="shop.loading_state"
        >
          {skeletonKeys.map((k) => (
            <Skeleton key={k} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="shop.empty_state"
          className="flex flex-col items-center justify-center py-20 text-foreground/50"
        >
          <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
          <p className="font-medium">No products in this category</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((product, idx) => (
            <motion.div
              key={String(product.id)}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.03 }}
            >
              <Card
                className="card-hover border-border overflow-hidden"
                data-ocid={`shop.product_card.${idx + 1}`}
              >
                <div className="h-32 bg-gradient-to-br from-primary/10 to-secondary flex items-center justify-center">
                  <ShoppingBag className="w-10 h-10 text-primary/40" />
                </div>
                <CardContent className="p-3">
                  <Badge
                    variant="outline"
                    className="text-xs mb-1.5 border-primary/30 text-primary/70"
                  >
                    {product.category}
                  </Badge>
                  <h3 className="font-medium text-sm leading-tight mb-1 line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-1">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold rupee-amount">
                      {formatRupees(product.price)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Stock: {String(product.stock)}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="w-full mt-2 bg-primary text-primary-foreground"
                    onClick={() => handleAdd(product)}
                    disabled={product.stock === BigInt(0)}
                    data-ocid={`shop.add_to_cart_button.${idx + 1}`}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    {product.stock === BigInt(0)
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
