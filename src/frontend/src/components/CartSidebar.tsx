import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllProducts,
  useCart,
  useRemoveFromCart,
  useUpdateCartQuantity,
} from "../hooks/useQueries";

interface CartSidebarProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export default function CartSidebar({
  open,
  onClose,
  onCheckout,
}: CartSidebarProps) {
  const { data: cartItems = [] } = useCart();
  const { data: allProducts = [] } = useAllProducts();
  const { mutate: updateQty } = useUpdateCartQuantity();
  const { mutate: removeItem } = useRemoveFromCart();
  const { loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success";

  const getProduct = (id: bigint) => allProducts.find((p) => p.id === id);

  const subtotal = cartItems.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product ? product.price * Number(item.quantity) : 0);
  }, 0);

  const handleCheckout = () => {
    if (!isLoggedIn) {
      toast.info("Please log in to checkout", {
        action: { label: "Login", onClick: login },
      });
      return;
    }
    onCheckout();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/40 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            data-ocid="cart.panel"
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-panel z-50 flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            {/* Cart header */}
            <div className="flex items-center justify-between px-5 py-4 bg-brand-teal-bright text-white">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                <h2 className="font-bold text-base uppercase tracking-wide">
                  Your Cart
                </h2>
                <span className="bg-white/20 text-white text-xs font-bold rounded-full px-2 py-0.5">
                  {cartItems.reduce((s, i) => s + Number(i.quantity), 0)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                data-ocid="cart.close_button"
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cart items */}
            <ScrollArea className="flex-1">
              {cartItems.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center h-64 gap-3"
                  data-ocid="cart.empty_state"
                >
                  <ShoppingBag className="h-12 w-12 text-border" />
                  <p className="text-muted-foreground font-medium">
                    Your cart is empty
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                    className="text-brand-teal border-brand-teal hover:bg-brand-teal hover:text-white"
                  >
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {cartItems.map((item, idx) => {
                    const product = getProduct(item.productId);
                    if (!product) return null;
                    return (
                      <div
                        key={item.productId.toString()}
                        data-ocid={`cart.item.${idx + 1}`}
                        className="flex gap-3"
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-brand-canvas shrink-0">
                          <img
                            src={
                              product.imageUrl ||
                              `https://picsum.photos/seed/${product.id}/100/100`
                            }
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                `https://picsum.photos/seed/${product.id}/100/100`;
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {product.name}
                          </p>
                          <p className="text-brand-teal font-bold text-sm">
                            ${product.price.toFixed(2)}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => {
                                const newQty = Number(item.quantity) - 1;
                                if (newQty <= 0) removeItem(item.productId);
                                else
                                  updateQty({
                                    productId: item.productId,
                                    quantity: BigInt(newQty),
                                  });
                              }}
                              data-ocid={`cart.toggle.${idx + 1}`}
                              className="h-6 w-6 rounded border border-border flex items-center justify-center hover:border-brand-teal hover:text-brand-teal transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-sm font-semibold w-6 text-center">
                              {Number(item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty({
                                  productId: item.productId,
                                  quantity: BigInt(Number(item.quantity) + 1),
                                })
                              }
                              data-ocid={`cart.toggle.${idx + 1}`}
                              className="h-6 w-6 rounded border border-border flex items-center justify-center hover:border-brand-teal hover:text-brand-teal transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.productId)}
                              data-ocid={`cart.delete_button.${idx + 1}`}
                              className="ml-auto p-1 text-muted-foreground hover:text-destructive transition-colors"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="border-t border-border p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-bold text-foreground">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <Separator />
                <Button
                  variant="outline"
                  className="w-full border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"
                  onClick={onClose}
                  data-ocid="cart.secondary_button"
                >
                  View Cart
                </Button>
                <Button
                  className="w-full bg-brand-orange hover:bg-brand-orange/90 text-white font-bold uppercase text-xs tracking-widest"
                  onClick={handleCheckout}
                  data-ocid="cart.primary_button"
                >
                  Proceed to Checkout
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
