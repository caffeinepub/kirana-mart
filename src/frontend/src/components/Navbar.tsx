import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useRouter } from "@tanstack/react-router";
import {
  ChevronDown,
  Leaf,
  LogOut,
  Menu,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function Navbar() {
  const { user, isAdmin, isAuthenticated, logout, login, isLoggingIn } =
    useAuth();
  const { totalItems, setCartOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  const navLinks = [
    { to: "/", label: "Home", ocid: "nav.home_link" },
    { to: "/shop", label: "Shop", ocid: "nav.shop_link" },
    { to: "/membership", label: "Membership", ocid: "nav.membership_link" },
    { to: "/orders", label: "Orders", ocid: "nav.orders_link", auth: true },
    ...(user?.isMember
      ? [
          {
            to: "/coupons",
            label: "Coupons",
            ocid: "nav.coupons_link",
            auth: true,
          },
          {
            to: "/wallet",
            label: "Wallet",
            ocid: "nav.wallet_link",
            auth: true,
          },
          {
            to: "/referral",
            label: "Referral",
            ocid: "nav.referral_link",
            auth: true,
          },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-xs">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 font-display font-bold text-xl text-primary"
        >
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Leaf className="w-4 h-4 text-primary-foreground" />
          </div>
          Kirana Mart
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.to}
              onClick={() => {
                if (link.auth && !isAuthenticated) {
                  login();
                  return;
                }
                router.navigate({ to: link.to });
              }}
              data-ocid={link.ocid}
              className="px-3 py-1.5 text-sm font-medium rounded-md text-foreground/70 hover:text-foreground hover:bg-accent transition-colors"
            >
              {link.label}
            </button>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              data-ocid="nav.admin_link"
              className="px-3 py-1.5 text-sm font-medium rounded-md text-primary hover:bg-secondary transition-colors"
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            data-ocid="nav.cart_button"
            className="relative p-2 rounded-md hover:bg-accent transition-colors"
          >
            <ShoppingCart className="w-5 h-5 text-foreground/70" />
            {totalItems > 0 && (
              <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs bg-primary">
                {totalItems}
              </Badge>
            )}
          </button>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {user?.name || "Account"}
                  </span>
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => router.navigate({ to: "/profile" })}
                >
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="nav.login_button"
              >
                {isLoggingIn ? "Connecting..." : "Login"}
              </Button>
              <Button
                size="sm"
                onClick={() => router.navigate({ to: "/register" })}
                data-ocid="nav.register_button"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Register
              </Button>
            </div>
          )}

          <button
            type="button"
            className="md:hidden p-2 rounded-md hover:bg-accent"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.to}
              onClick={() => {
                if (link.auth && !isAuthenticated) {
                  login();
                  return;
                }
                router.navigate({ to: link.to });
                setMobileOpen(false);
              }}
              className="block w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent"
            >
              {link.label}
            </button>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm rounded-md text-primary hover:bg-secondary"
            >
              Admin Panel
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
