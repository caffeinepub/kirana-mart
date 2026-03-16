import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Crown, ShoppingBag, Tag, User, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useMyCoupons, useMyOrders, useMyWallet } from "../hooks/useQueries";
import { formatDate, formatRupees } from "../lib/formatters";

export function ProfilePage() {
  const { user, isAuthenticated, login, logout } = useAuth();
  const { data: orders = [] } = useMyOrders();
  const { data: coupons = [] } = useMyCoupons();
  const { data: wallet } = useMyWallet();

  if (!isAuthenticated)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <User className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">
          Sign in to view profile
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

  if (!user)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">
          Profile not found. Please register.
        </p>
      </div>
    );

  const couponsUsed = coupons.filter((c) => c.isUsed).length;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-start gap-5 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
            <User className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">{user.name}</h1>
            <p className="text-muted-foreground text-sm">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              {user.isMember ? (
                <Badge className="bg-primary text-primary-foreground gap-1">
                  <Crown className="w-3 h-3" />
                  Member
                </Badge>
              ) : (
                <Badge variant="outline">Free Account</Badge>
              )}
              {user.isActive ? (
                <Badge
                  variant="outline"
                  className="text-green-600 border-green-200"
                >
                  Active
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-destructive border-destructive/20"
                >
                  Inactive
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            {
              icon: ShoppingBag,
              label: "Orders",
              value: String(orders.length),
              color: "text-blue-600",
            },
            {
              icon: Tag,
              label: "Coupons Used",
              value: `${couponsUsed}/${coupons.length}`,
              color: "text-amber-600",
            },
            {
              icon: Wallet,
              label: "Referral Wallet",
              value: formatRupees(wallet?.referralBalance ?? BigInt(0)),
              color: "text-green-600",
            },
            {
              icon: Wallet,
              label: "Hero Wallet",
              value: formatRupees(wallet?.heroBalance ?? BigInt(0)),
              color: "text-purple-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="border-border">
                <CardContent className="p-4">
                  <Icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                  <div className="font-display font-bold text-sm">
                    {stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <Card className="border-border mb-4">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Member Since</span>
              <span>{formatDate(user.createdAt)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Membership Status</span>
              <span className="font-medium">
                {user.isMember ? "Active" : "Inactive"}
              </span>
            </div>
            {user.isMember && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Referral Code</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(user.referralCode);
                    toast.success("Copied!");
                  }}
                  className="flex items-center gap-1.5 font-mono font-bold text-primary hover:underline"
                >
                  {user.referralCode} <Copy className="w-3 h-3" />
                </button>
              </div>
            )}
          </CardContent>
        </Card>
        <Button
          variant="outline"
          onClick={logout}
          className="w-full text-destructive border-destructive/20 hover:bg-destructive/5"
          data-ocid="profile.sign_out_button"
        >
          Sign Out
        </Button>
      </motion.div>
    </div>
  );
}
