import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle2, Tag } from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { useMyCoupons } from "../hooks/useQueries";
import { formatDate, formatRupees } from "../lib/formatters";

export function CouponsPage() {
  const { user, isAuthenticated, login } = useAuth();
  const { data: coupons = [], isLoading } = useMyCoupons();

  if (!isAuthenticated)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Tag className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">
          Sign in to view coupons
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

  if (!user?.isMember)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Tag className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">Members Only</h2>
        <p className="text-muted-foreground">
          Purchase a membership to receive coupons.
        </p>
      </div>
    );

  const available = coupons.filter((c) => !c.isUsed).length;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">My Coupons</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {available}/{coupons.length} coupons available
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-display font-bold text-primary">
            {formatRupees(BigInt(available) * BigInt(10000))}
          </div>
          <p className="text-xs text-muted-foreground">Savings available</p>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 mb-6">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-amber-800 mb-1">
            Coupon Usage Rules
          </p>
          <ul className="space-y-0.5 text-amber-700">
            <li>\u2022 Minimum order of \u20b91,000 required to use coupons</li>
            <li>\u2022 Maximum 3 coupons per day</li>
            <li>\u2022 Each coupon gives \u20b9100 discount</li>
          </ul>
        </div>
      </div>
      {isLoading ? (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-3"
          data-ocid="coupons.loading_state"
        >
          {["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"].map(
            (k) => (
              <Skeleton key={k} className="h-28 rounded-xl" />
            ),
          )}
        </div>
      ) : coupons.length === 0 ? (
        <div
          data-ocid="coupons.empty_state"
          className="text-center py-12 text-muted-foreground"
        >
          <Tag className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No coupons yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {coupons.map((coupon, idx) => (
            <motion.div
              key={String(coupon.id)}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.04 }}
            >
              <Card
                className={`border-2 ${coupon.isUsed ? "border-muted bg-muted/30 opacity-60" : "border-primary/30 bg-primary/5"}`}
                data-ocid={`coupon.item.${idx + 1}`}
              >
                <CardContent className="p-4 text-center">
                  <div
                    className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${coupon.isUsed ? "bg-muted" : "bg-primary/10"}`}
                  >
                    {coupon.isUsed ? (
                      <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <Tag className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div className="font-display font-bold text-lg rupee-amount">
                    {formatRupees(coupon.value)}
                  </div>
                  <Badge
                    className={`mt-1 text-xs ${coupon.isUsed ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}
                  >
                    {coupon.isUsed ? "Used" : "Available"}
                  </Badge>
                  {coupon.isUsed && coupon.usedAt && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(coupon.usedAt)}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
