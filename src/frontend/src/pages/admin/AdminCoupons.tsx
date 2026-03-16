import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Ticket } from "lucide-react";
import { useAdminCouponUsage } from "../../hooks/useQueries";
import { formatDate, formatRupees } from "../../lib/formatters";

export function AdminCoupons() {
  const { data: coupons = [], isLoading } = useAdminCouponUsage();

  return (
    <div>
      <h1 className="text-2xl font-display font-bold mb-6">Coupon Usage</h1>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Ticket className="w-4 h-4" />
            {coupons.length} coupons
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {["a", "b", "c", "d", "e"].map((k) => (
                <Skeleton key={k} className="h-10" />
              ))}
            </div>
          ) : (
            <Table data-ocid="admin.coupons_table">
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Coupon #</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Used On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons.map((item, idx) => (
                  <TableRow
                    key={`${item.userEmail}-${String(item.coupon.id)}`}
                    data-ocid={`admin.coupon_row.${idx + 1}`}
                  >
                    <TableCell className="font-medium">
                      {item.userName}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {item.userEmail}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      #{String(item.coupon.id)}
                    </TableCell>
                    <TableCell className="rupee-amount font-semibold">
                      {formatRupees(item.coupon.value)}
                    </TableCell>
                    <TableCell>
                      {item.coupon.isUsed ? (
                        <Badge className="bg-red-100 text-red-700 text-xs">
                          Used
                        </Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          Available
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {item.coupon.usedAt
                        ? formatDate(item.coupon.usedAt)
                        : "\u2014"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
