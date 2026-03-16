import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle,
  Crown,
  ShoppingBag,
  Tag,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useDashboardStats } from "../../hooks/useQueries";
import { formatRupees } from "../../lib/formatters";

const statCards = [
  {
    key: "totalUsers",
    label: "Total Users",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    key: "totalMembers",
    label: "Members",
    icon: Crown,
    color: "bg-green-50 text-green-600",
  },
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: ShoppingBag,
    color: "bg-amber-50 text-amber-600",
  },
  {
    key: "totalRevenue",
    label: "Revenue",
    icon: TrendingUp,
    color: "bg-purple-50 text-purple-600",
    isRupees: true,
  },
  {
    key: "totalCouponsIssued",
    label: "Coupons Issued",
    icon: Tag,
    color: "bg-orange-50 text-orange-600",
  },
  {
    key: "totalCouponsUsed",
    label: "Coupons Used",
    icon: CheckCircle,
    color: "bg-pink-50 text-pink-600",
  },
];

export function AdminDashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  return (
    <div>
      <h1 className="text-2xl font-display font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((sc, i) => {
          const Icon = sc.icon;
          const value = stats ? ((stats as any)[sc.key] as bigint) : null;
          return (
            <motion.div
              key={sc.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${sc.color}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    {sc.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <div className="text-2xl font-display font-bold">
                      {value !== null
                        ? sc.isRupees
                          ? formatRupees(value)
                          : String(value)
                        : "0"}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
