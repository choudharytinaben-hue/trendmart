import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useAllProducts, useCart, useClearCart } from "../hooks/useQueries";

interface CheckoutPageProps {
  onBack: () => void;
}

export default function CheckoutPage({ onBack }: CheckoutPageProps) {
  const { data: cartItems = [] } = useCart();
  const { data: allProducts = [] } = useAllProducts();
  const { mutate: clearCart, isPending } = useClearCart();

  const getProduct = (id: bigint) => allProducts.find((p) => p.id === id);

  const subtotal = cartItems.reduce((sum, item) => {
    const p = getProduct(item.productId);
    return sum + (p ? p.price * Number(item.quantity) : 0);
  }, 0);
  const shipping = subtotal > 50 ? 0 : 5;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handlePay = () => {
    clearCart(undefined, {
      onSuccess: () => {
        toast.success(
          "Order placed successfully! Thank you for shopping with TrendMart.",
        );
        onBack();
      },
      onError: () => toast.error("Payment failed. Please try again."),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={onBack}
        data-ocid="checkout.link"
        className="flex items-center gap-2 text-brand-teal text-sm font-semibold mb-6 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </button>

      <h1 className="text-2xl font-bold text-foreground mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order items */}
        <div className="lg:col-span-2 space-y-4">
          <Card data-ocid="checkout.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Order Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cartItems.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm"
                  data-ocid="checkout.empty_state"
                >
                  Your cart is empty.
                </p>
              ) : (
                cartItems.map((item, idx) => {
                  const product = getProduct(item.productId);
                  if (!product) return null;
                  return (
                    <div
                      key={item.productId.toString()}
                      data-ocid={`checkout.item.${idx + 1}`}
                      className="flex items-center gap-4"
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-brand-canvas shrink-0">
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
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{product.name}</p>
                        <p className="text-muted-foreground text-xs">
                          {product.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm">
                          ${(product.price * Number(item.quantity)).toFixed(2)}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          Qty: {Number(item.quantity)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card data-ocid="checkout.panel">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? (
                    <span className="text-brand-teal">Free</span>
                  ) : (
                    `$${shipping.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (8%)</span>
                <span className="font-medium">${tax.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-brand-teal">${total.toFixed(2)}</span>
              </div>

              <Button
                className="w-full bg-brand-teal hover:bg-brand-teal/90 text-white font-bold uppercase text-xs tracking-widest mt-2"
                onClick={handlePay}
                disabled={isPending || cartItems.length === 0}
                data-ocid="checkout.submit_button"
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" /> Pay ${total.toFixed(2)}
                  </span>
                )}
              </Button>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs border-border hover:bg-secondary"
                  data-ocid="checkout.secondary_button"
                >
                  <span className="font-bold">G</span>&nbsp;Pay
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs border-border hover:bg-secondary"
                  data-ocid="checkout.toggle"
                >
                  <span className="text-blue-600 font-bold">Pay</span>
                  <span className="text-sky-400 font-bold">Pal</span>
                </Button>
              </div>

              {subtotal < 50 && (
                <p className="text-xs text-muted-foreground text-center">
                  Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
