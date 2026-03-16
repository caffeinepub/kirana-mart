import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useRouter } from "@tanstack/react-router";
import { AlertCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  useCouponsUsedToday,
  useMyCoupons,
  usePlaceOrder,
} from "../hooks/useQueries";
import { formatRupees } from "../lib/formatters";

export function CartSheet() {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    selectedCoupons,
    setSelectedCoupons,
    isCartOpen,
    setCartOpen,
  } = useCart();
  const { user, isAuthenticated, login } = useAuth();
  const { data: coupons = [] } = useMyCoupons();
  const { data: couponsUsedToday = BigInt(0) } = useCouponsUsedToday();
  const placeOrder = usePlaceOrder();
  const router = useRouter();

  const availableCoupons = coupons.filter((c) => !c.isUsed);
  const MIN_ORDER = BigInt(100000);
  const MAX_COUPONS = 3;
  const couponsLeftToday = MAX_COUPONS - Number(couponsUsedToday);
  const canUseCoupons = subtotal >= MIN_ORDER;
  const discount = BigInt(selectedCoupons.length) * BigInt(10000);
  const finalAmount = subtotal > discount ? subtotal - discount : BigInt(0);

  const toggleCoupon = (id: bigint) => {
    if (selectedCoupons.includes(id)) {
      setSelectedCoupons(selectedCoupons.filter((c) => c !== id));
    } else {
      if (selectedCoupons.length >= MAX_COUPONS) {
        toast.error("Maximum 3 coupons per order");
        return;
      }
      if (selectedCoupons.length >= couponsLeftToday) {
        toast.error(`Only ${couponsLeftToday} coupon(s) left today`);
        return;
      }
      setSelectedCoupons([...selectedCoupons, id]);
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      login();
      return;
    }
    if (items.length === 0) return;
    try {
      await placeOrder.mutateAsync({
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: BigInt(i.quantity),
        })),
        couponIds: selectedCoupons,
      });
      clearCart();
      setCartOpen(false);
      toast.success("Order placed successfully! \uD83C\uDF89");
      router.navigate({ to: "/orders" });
    } catch {
      toast.error("Failed to place order. Please try again.");
    }
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <SheetTitle className="font-display flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            Your Cart
            {items.length > 0 && (
              <Badge className="ml-1 bg-primary">{items.length}</Badge>
            )}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {items.length === 0 ? (
            <div
              data-ocid="cart.empty_state"
              className="flex flex-col items-center justify-center h-48 text-foreground/50"
            >
              <ShoppingBag className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-medium">Your cart is empty</p>
              <p className="text-sm">Add products from the shop</p>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={String(item.product.id)}
                className="flex gap-3 p-3 bg-secondary/40 rounded-lg"
              >
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <ShoppingBag className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {item.product.name}
                  </p>
                  <p className="text-sm rupee-amount">
                    {formatRupees(item.product.price)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-accent"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                    className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-accent"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id)}
                    data-ocid={`cart.remove_item_button.${idx + 1}`}
                    className="ml-1 p-1 text-destructive hover:bg-destructive/10 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t px-6 py-4 space-y-4">
            {user?.isMember && availableCoupons.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold">Apply Coupons</p>
                  <span className="text-xs text-muted-foreground">
                    {couponsLeftToday} left today
                  </span>
                </div>
                {!canUseCoupons && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 rounded p-2 mb-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Min order \u20b91,000 to use coupons
                  </div>
                )}
                <div
                  className="space-y-1.5 max-h-28 overflow-y-auto"
                  data-ocid="cart.coupon_select"
                >
                  {availableCoupons.slice(0, 6).map((coupon, i) => (
                    <div
                      key={String(coupon.id)}
                      className="flex items-center gap-2"
                    >
                      <Checkbox
                        id={`c-${String(coupon.id)}`}
                        checked={selectedCoupons.includes(coupon.id)}
                        onCheckedChange={() => toggleCoupon(coupon.id)}
                        disabled={
                          !canUseCoupons ||
                          (couponsLeftToday === 0 &&
                            !selectedCoupons.includes(coupon.id))
                        }
                        data-ocid={`cart.coupon_checkbox.${i + 1}`}
                      />
                      <Label
                        htmlFor={`c-${String(coupon.id)}`}
                        className="text-sm cursor-pointer"
                      >
                        Coupon #{String(coupon.id)} \u2014{" "}
                        {formatRupees(coupon.value)}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <Separator />
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatRupees(subtotal)}</span>
              </div>
              {selectedCoupons.length > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon Discount</span>
                  <span>- {formatRupees(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-1">
                <span>Total</span>
                <span className="rupee-amount">
                  {formatRupees(finalAmount)}
                </span>
              </div>
            </div>
            <Button
              className="w-full bg-primary text-primary-foreground"
              onClick={handleCheckout}
              disabled={placeOrder.isPending}
              data-ocid="cart.place_order_button"
            >
              {placeOrder.isPending
                ? "Placing Order..."
                : `Place Order \u2014 ${formatRupees(finalAmount)}`}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
