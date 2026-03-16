import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AdminLayout } from "./components/AdminLayout";
import { CartSheet } from "./components/CartSheet";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { CouponsPage } from "./pages/CouponsPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { MembershipPage } from "./pages/MembershipPage";
import { OrdersPage } from "./pages/OrdersPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ReferralPage } from "./pages/ReferralPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ShopPage } from "./pages/ShopPage";
import { WalletPage } from "./pages/WalletPage";
import { AdminCoupons } from "./pages/admin/AdminCoupons";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { AdminProducts } from "./pages/admin/AdminProducts";
import { AdminUsers } from "./pages/admin/AdminUsers";

function UserLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartSheet />
    </div>
  );
}

function AdminWrapper() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}

const rootRoute = createRootRoute({
  component: () => (
    <AuthProvider>
      <CartProvider>
        <Outlet />
        <Toaster position="top-right" richColors />
      </CartProvider>
    </AuthProvider>
  ),
});

const userLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "user-layout",
  component: UserLayout,
});
const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminWrapper,
});

const indexRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/",
  component: HomePage,
});
const loginRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/login",
  component: LoginPage,
});
const registerRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/register",
  component: RegisterPage,
});
const membershipRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/membership",
  component: MembershipPage,
});
const shopRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/shop",
  component: ShopPage,
});
const walletRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/wallet",
  component: WalletPage,
});
const couponsRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/coupons",
  component: CouponsPage,
});
const ordersRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/orders",
  component: OrdersPage,
});
const referralRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/referral",
  component: ReferralPage,
});
const profileRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/profile",
  component: ProfilePage,
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/",
  component: AdminDashboard,
});
const adminUsersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/users",
  component: AdminUsers,
});
const adminProductsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/products",
  component: AdminProducts,
});
const adminOrdersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/orders",
  component: AdminOrders,
});
const adminCouponsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/coupons",
  component: AdminCoupons,
});

const routeTree = rootRoute.addChildren([
  userLayoutRoute.addChildren([
    indexRoute,
    loginRoute,
    registerRoute,
    membershipRoute,
    shopRoute,
    walletRoute,
    couponsRoute,
    ordersRoute,
    referralRoute,
    profileRoute,
  ]),
  adminLayoutRoute.addChildren([
    adminIndexRoute,
    adminUsersRoute,
    adminProductsRoute,
    adminOrdersRoute,
    adminCouponsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
