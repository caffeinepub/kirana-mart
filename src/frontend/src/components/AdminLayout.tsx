import { Link, useRouter } from "@tanstack/react-router";
import {
  ChevronRight,
  LayoutDashboard,
  Leaf,
  LogOut,
  Package,
  ShoppingBag,
  Ticket,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

const sidebarLinks = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const router = useRouter();
  const currentPath = router.state.location.pathname;

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col fixed inset-y-0 left-0 z-40">
        <div className="p-5 border-b border-sidebar-border">
          <Link
            to="/"
            className="flex items-center gap-2 font-display font-bold text-lg"
          >
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            Kirana Mart
          </Link>
          <p className="text-xs text-sidebar-foreground/60 mt-1 ml-9">
            Admin Panel
          </p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = link.exact
              ? currentPath === link.to
              : currentPath.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                data-ocid={`admin.${link.label.toLowerCase()}_link`}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {link.label}
                </span>
                {isActive && <ChevronRight className="w-3 h-3" />}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 ml-64 p-8 bg-background min-h-screen">
        {children}
      </main>
    </div>
  );
}
