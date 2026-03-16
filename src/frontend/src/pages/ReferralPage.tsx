import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Copy, Share2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useMyReferralCode, useMyReferrals } from "../hooks/useQueries";
import { formatDate, formatRupees } from "../lib/formatters";

export function ReferralPage() {
  const { user, isAuthenticated, login } = useAuth();
  const { data: referrals = [], isLoading } = useMyReferrals();
  const { data: referralCode = "" } = useMyReferralCode();
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  if (!isAuthenticated)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Users className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">
          Sign in to access referrals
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
        <Users className="w-16 h-16 mx-auto mb-4 text-primary/30" />
        <h2 className="text-xl font-display font-bold mb-2">Members Only</h2>
        <p className="text-muted-foreground">
          Purchase a membership to get your referral code.
        </p>
      </div>
    );

  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;
  const totalEarned =
    BigInt(referrals.filter((r) => r.isMember).length) * BigInt(7500);

  const copy = async (text: string, type: "code" | "link") => {
    await navigator.clipboard.writeText(text);
    if (type === "code") {
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } else {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-display font-bold mb-6">Referral Program</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Total Referred",
            value: String(referrals.length),
            color: "text-primary",
          },
          {
            label: "Members Joined",
            value: String(referrals.filter((r) => r.isMember).length),
            color: "text-blue-600",
          },
          {
            label: "Total Earned",
            value: formatRupees(totalEarned),
            color: "text-green-600",
          },
        ].map((stat) => (
          <Card key={stat.label} className="border-border">
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-display font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="space-y-4 mb-6">
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Your Referral Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <code className="flex-1 bg-white rounded-lg border border-border px-4 py-3 font-mono font-bold text-xl text-primary tracking-wider">
                {referralCode}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={() => copy(referralCode, "code")}
                data-ocid="referral.copy_code_button"
              >
                {codeCopied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Shareable Link
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <p className="flex-1 bg-muted/50 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground truncate">
                {referralLink}
              </p>
              <Button
                variant="outline"
                size="icon"
                onClick={() => copy(referralLink, "link")}
                data-ocid="referral.copy_link_button"
              >
                {linkCopied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <h2 className="text-lg font-display font-semibold mb-3">
        Referred Members
      </h2>
      {isLoading ? (
        <div className="space-y-2">
          {["a", "b", "c"].map((k) => (
            <Skeleton key={k} className="h-14" />
          ))}
        </div>
      ) : referrals.length === 0 ? (
        <div
          data-ocid="referral.empty_state"
          className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-xl"
        >
          <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No referrals yet. Share your code to earn \u20b975 per member!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {referrals.map((ref, idx) => (
            <motion.div
              key={ref.email}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div
                className="flex items-center justify-between p-4 bg-card border border-border rounded-xl"
                data-ocid={`referral.item.${idx + 1}`}
              >
                <div>
                  <p className="font-medium text-sm">{ref.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {ref.email} \u2022 Joined {formatDate(ref.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  {ref.isMember ? (
                    <>
                      <Badge className="bg-primary text-primary-foreground text-xs">
                        Member
                      </Badge>
                      <p className="text-xs text-green-600 mt-1">
                        +{formatRupees(7500)}
                      </p>
                    </>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      Registered
                    </Badge>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
