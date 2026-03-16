import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { OrderStatus } from "../../backend";
import { useAdminOrders, useUpdateOrderStatus } from "../../hooks/useQueries";
import { formatDateTime, formatRupees } from "../../lib/formatters";

const statusColors: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "bg-amber-100 text-amber-700",
  [OrderStatus.confirmed]: "bg-blue-100 text-blue-700",
  [OrderStatus.delivered]: "bg-green-100 text-green-700",
};

export function AdminOrders() {
  const { data: orders = [], isLoading } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (id: bigint, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const sorted = [...orders].sort((a, b) => Number(b.createdAt - a.createdAt));

  return (
    <div>
      <h1 className="text-2xl font-display font-bold mb-6">Orders</h1>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm">
            {orders.length} total orders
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
            <Table data-ocid="admin.orders_table">
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Update</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((order, idx) => (
                  <TableRow
                    key={String(order.id)}
                    data-ocid={`admin.order_row.${idx + 1}`}
                  >
                    <TableCell className="font-mono text-sm">
                      #{String(order.id)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {order.items.length} item
                      {order.items.length !== 1 ? "s" : ""}
                    </TableCell>
                    <TableCell className="font-semibold rupee-amount">
                      {formatRupees(order.finalAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`text-xs ${statusColors[order.status]}`}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        onValueChange={(v) =>
                          handleStatusChange(order.id, v as OrderStatus)
                        }
                      >
                        <SelectTrigger
                          className="h-7 text-xs w-28"
                          data-ocid={`admin.order_status_select.${idx + 1}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={OrderStatus.pending}>
                            Pending
                          </SelectItem>
                          <SelectItem value={OrderStatus.confirmed}>
                            Confirmed
                          </SelectItem>
                          <SelectItem value={OrderStatus.delivered}>
                            Delivered
                          </SelectItem>
                        </SelectContent>
                      </Select>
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
