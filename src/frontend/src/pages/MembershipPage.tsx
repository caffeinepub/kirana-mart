import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Crown, Loader2, Tag, Users, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { usePurchaseMembership } from "../hooks/useQueries";

const benefits = [
  {
    icon: Tag,
    title: "12 \u00d7 \u20b9100 Coupons",
    desc: "\u20b91,200 worth of coupons issued instantly on joining.",
    color: "text-green-600",
  },
  {
    icon: Users,
    title: "\u20b975 per Referral",
    desc: "Credited to your Referral Wallet for every member you bring in.",
    color: "text-amber-600",
  },
  {
    icon: Wallet,
    title: "Hero Wallet 2%",
    desc: "Earn 2% of every order placed by your referred members, forever.",
    color: "text-blue-600",
  },
  {
    icon: Tag,
    title: "Exclusive Member Deals",
    desc: "Access to member-only prices and early offers.",
    color: "text-purple-600",
  },
];

export function MembershipPage() {
  const { user, isAuthenticated, login, refetchUser } = useAuth();
  const purchaseMutation = usePurchaseMembership();

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      login();
      return;
    }
    try {
      await purchaseMutation.mutateAsync();
      await refetchUser();
      toast.success("Membership activated! \u2728 Welcome to Kirana Mart!");
    } catch {
      toast.error("Purchase failed. Please try again.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {user?.isMember ? (
          <div className="text-center mb-10">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Crown className="w-10 h-10 text-primary" />
            </div>
            <Badge className="bg-primary text-primary-foreground mb-3">
              Active Member
            </Badge>
            <h1 className="text-3xl font-display font-bold mb-2">
              You're a Kirana Mart Member!
            </h1>
            <p className="text-muted-foreground">
              Your membership is active. Enjoy all the benefits below.
            </p>
          </div>
        ) : (
          <div className="text-center mb-10">
            <h1 className="text-3xl font-display font-bold mb-3">
              Join Kirana Mart
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              One-time membership fee of \u20b91,000. Get \u20b91,200 in coupons
              instantly \u2014 that's an immediate \u20b9200 saving.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {benefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="border-border h-full">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className={`mt-0.5 ${b.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm mb-1">{b.title}</p>
                      <p className="text-xs text-muted-foreground">{b.desc}</p>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-primary ml-auto flex-shrink-0 mt-0.5" />
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {!user?.isMember && (
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="font-display text-xl text-center">
                Membership Pricing
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div>
                <div className="text-5xl font-display font-bold text-primary">
                  \u20b91,000
                </div>
                <p className="text-muted-foreground text-sm mt-1">
                  One-time fee \u2022 Lifetime benefits
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-border">
                <p className="text-sm text-green-600 font-medium">
                  \u2728 You get \u20b91,200 in coupons \u2014 instant \u20b9200
                  profit!
                </p>
              </div>
              <Button
                size="lg"
                className="w-full bg-primary text-primary-foreground"
                onClick={handlePurchase}
                disabled={purchaseMutation.isPending || !isAuthenticated}
                data-ocid="membership.purchase_button"
              >
                {purchaseMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : isAuthenticated ? (
                  "Purchase Membership for \u20b91,000"
                ) : (
                  "Login to Purchase"
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                By purchasing, you agree to our membership terms.
              </p>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
