import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Clock, ShoppingBag, Truck } from "lucide-react";
import { motion } from "motion/react";
import { OrderStatus } from "../backend";
import { useAuth } from "../context/AuthContext";
import { useMyOrders } from "../hooks/useQueries";
import { formatDateTime, formatRupees } from "../lib/formatters";

const statusConfig = {
  [OrderStatus.pending]: {
    label: "Pending",
    icon: Clock,
    color: "bg-amber-100 text-amber-700 border-amber-200",
  },
  [OrderStatus.confirmed]: {
    label: "Confirmed",
    icon: CheckCircle,
    color: "bg-blue-100 text-blue-700 border-blue-200",
  },
  [OrderStatus.delivered]: {
    label: "Delivered",
    icon: Truck,
    color: "bg-green-100 text-green-700 border-green-200",
  },
};

export function OrdersPage() {
  const { isAuthenticated, login } = useAuth();
  const { data: orders = [], isLoading } = useMyOrders();

  if (!isAuthenticated)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">
          Sign in to view orders
        </h2>
        <button
          type="button"
          onClick={login}
          className="text-primary font-medium hover:underline"
        >
          Sign in
        </button>
      </div>
    );

  const sorted = [...orders].sort((a, b) => Number(b.createdAt - a.createdAt));

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-display font-bold mb-6">My Orders</h1>
      {isLoading ? (
        <div className="space-y-4" data-ocid="orders.loading_state">
          {["a", "b", "c"].map((k) => (
            <Skeleton key={k} className="h-32" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div
          data-ocid="orders.empty_state"
          className="text-center py-20 text-foreground/50"
        >
          <ShoppingBag className="w-14 h-14 mx-auto mb-4 opacity-20" />
          <p className="font-medium">No orders yet</p>
          <p className="text-sm">Start shopping to see your orders here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((order, idx) => {
            const sc = statusConfig[order.status];
            const Icon = sc.icon;
            return (
              <motion.div
                key={String(order.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Card
                  className="border-border"
                  data-ocid={`orders.item.${idx + 1}`}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-sm">
                          Order #{String(order.id)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <Badge
                        className={`border ${sc.color} flex items-center gap-1`}
                      >
                        <Icon className="w-3 h-3" />
                        {sc.label}
                      </Badge>
                    </div>
                    <div className="space-y-1 mb-3">
                      {order.items.map((item) => (
                        <div
                          key={String(item.productId)}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-foreground/80">
                            {item.productName} \u00d7{String(item.quantity)}
                          </span>
                          <span>
                            {formatRupees(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 border-t border-border space-y-1 text-sm">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span>{formatRupees(order.subtotal)}</span>
                      </div>
                      {order.discountAmount > BigInt(0) && (
                        <div className="flex justify-between text-green-600">
                          <span>
                            Discount ({order.couponsUsed.length} coupon
                            {order.couponsUsed.length > 1 ? "s" : ""})
                          </span>
                          <span>- {formatRupees(order.discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span className="rupee-amount">
                          {formatRupees(order.finalAmount)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
