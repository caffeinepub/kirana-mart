import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { useAdminUsers, useToggleUserActive } from "../../hooks/useQueries";
import { formatDate } from "../../lib/formatters";

export function AdminUsers() {
  const { data: users = [], isLoading } = useAdminUsers();
  const toggleActive = useToggleUserActive();

  const handleToggle = async (userId: any, name: string) => {
    try {
      await toggleActive.mutateAsync(userId);
      toast.success(`${name} status updated`);
    } catch {
      toast.error("Failed to update user");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-bold mb-6">Users</h1>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="w-4 h-4" />
            {users.length} total users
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
            <Table data-ocid="admin.users_table">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Membership</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user, idx) => (
                  <TableRow
                    key={user.email}
                    data-ocid={`admin.users_row.${idx + 1}`}
                  >
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      {user.isMember ? (
                        <Badge className="bg-primary text-primary-foreground text-xs">
                          Member
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          Free
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </TableCell>
                    <TableCell>
                      {user.isActive ? (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700 text-xs">
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggle(user, user.name)}
                        disabled={toggleActive.isPending}
                        data-ocid={`admin.toggle_active_button.${idx + 1}`}
                        className="text-xs h-7"
                      >
                        {toggleActive.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : user.isActive ? (
                          "Deactivate"
                        ) : (
                          "Activate"
                        )}
                      </Button>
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
