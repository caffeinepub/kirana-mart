import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, TrendingUp, Users, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { WalletType } from "../backend";
import { useAuth } from "../context/AuthContext";
import { useMyWallet } from "../hooks/useQueries";
import { formatDateTime, formatRupees } from "../lib/formatters";

export function WalletPage() {
  const { user, isAuthenticated, login } = useAuth();
  const { data: wallet, isLoading } = useMyWallet();

  if (!isAuthenticated)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Wallet className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">
          Sign in to view your wallet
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
        <Wallet className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">Members Only</h2>
        <p className="text-muted-foreground">
          Purchase a membership to access your wallets.
        </p>
      </div>
    );

  const referralTxns =
    wallet?.transactions.filter((t) => t.walletType === WalletType.referral) ??
    [];
  const heroTxns =
    wallet?.transactions.filter((t) => t.walletType === WalletType.hero) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-display font-bold mb-6">My Wallets</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card
            className="border-green-200 bg-green-50"
            data-ocid="wallet.referral_balance_card"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Referral Wallet
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <div className="text-3xl font-display font-bold text-green-700">
                  {formatRupees(wallet?.referralBalance ?? BigInt(0))}
                </div>
              )}
              <p className="text-xs text-green-600 mt-1">
                {formatRupees(7500)} per referred member
              </p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card
            className="border-blue-200 bg-blue-50"
            data-ocid="wallet.hero_balance_card"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Hero Wallet
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <div className="text-3xl font-display font-bold text-blue-700">
                  {formatRupees(wallet?.heroBalance ?? BigInt(0))}
                </div>
              )}
              <p className="text-xs text-blue-600 mt-1">
                2% of referred members' orders
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all" data-ocid="wallet.all_tab">
            All Transactions
          </TabsTrigger>
          <TabsTrigger value="referral" data-ocid="wallet.referral_tab">
            Referral
          </TabsTrigger>
          <TabsTrigger value="hero" data-ocid="wallet.hero_tab">
            Hero
          </TabsTrigger>
        </TabsList>
        {(["all", "referral", "hero"] as const).map((tab) => {
          const txns =
            tab === "all"
              ? (wallet?.transactions ?? [])
              : tab === "referral"
                ? referralTxns
                : heroTxns;
          return (
            <TabsContent key={tab} value={tab}>
              {isLoading ? (
                <div className="space-y-2">
                  {["a", "b", "c"].map((k) => (
                    <Skeleton key={k} className="h-16" />
                  ))}
                </div>
              ) : txns.length === 0 ? (
                <div
                  data-ocid="wallet.empty_state"
                  className="text-center py-12 text-muted-foreground"
                >
                  <Wallet className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No transactions yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {txns.map((txn, i) => (
                    <div
                      key={String(txn.id)}
                      className="flex items-center justify-between p-4 bg-card rounded-xl border border-border"
                      data-ocid={`wallet.transaction_item.${i + 1}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center ${txn.walletType === WalletType.referral ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"}`}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {txn.description}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(txn.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold rupee-amount">
                          +{formatRupees(txn.amount)}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {txn.walletType}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
