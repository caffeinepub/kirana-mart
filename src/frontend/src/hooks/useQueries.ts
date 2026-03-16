import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CouponId, OrderStatus, ProductId } from "../backend";
import { useActor } from "./useActor";

export function useProducts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCategories() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyOrders() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myOrders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyCoupons() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myCoupons"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyCoupons();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyWallet() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myWallet"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyWallet();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyReferrals() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myReferrals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyReferrals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyReferralCode() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myReferralCode"],
    queryFn: async () => {
      if (!actor) return "";
      return actor.getMyReferralCode();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCouponsUsedToday() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["couponsUsedToday"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getCouponsUsedToday();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminUsers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminOrders() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["adminOrders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminCouponUsage() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["adminCouponUsage"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCouponUsage();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePurchaseMembership() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.purchaseMembership();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myCoupons"] });
      qc.invalidateQueries({ queryKey: ["myWallet"] });
    },
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      items,
      couponIds,
    }: {
      items: { productId: ProductId; quantity: bigint }[];
      couponIds: CouponId[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.placeOrder(items, couponIds);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myOrders"] });
      qc.invalidateQueries({ queryKey: ["myCoupons"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["couponsUsedToday"] });
    },
  });
}

export function useToggleUserActive() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: any) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleUserActive(userId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: OrderStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateOrderStatus(id, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminOrders"] });
    },
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      category: string;
      price: bigint;
      stock: bigint;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addProduct(
        data.name,
        data.category,
        data.price,
        data.stock,
        data.description,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name?: string;
      category?: string;
      price?: bigint;
      stock?: bigint;
      description?: string;
      isActive?: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateProduct(
        data.id,
        data.name ?? null,
        data.category ?? null,
        data.price ?? null,
        data.stock ?? null,
        data.description ?? null,
        data.isActive ?? null,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useRegisterUser() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      password: string;
      referralCode: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerUser(
        data.name,
        data.email,
        data.password,
        data.referralCode,
      );
    },
  });
}
