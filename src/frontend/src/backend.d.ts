import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    id: ProductId;
    name: string;
    description: string;
    isActive: boolean;
    stock: bigint;
    category: string;
    price: bigint;
}
export type Time = bigint;
export interface Coupon {
    id: CouponId;
    value: bigint;
    usedAt?: Time;
    userId: UserId;
    isUsed: boolean;
    orderId?: OrderId;
}
export interface OrderItem {
    productId: ProductId;
    productName: string;
    quantity: bigint;
    unitPrice: bigint;
}
export interface WalletTransaction {
    id: TransactionId;
    userId: UserId;
    createdAt: Time;
    description: string;
    walletType: WalletType;
    amount: bigint;
}
export interface Order {
    id: OrderId;
    status: OrderStatus;
    couponsUsed: Array<CouponId>;
    finalAmount: bigint;
    userId: UserId;
    discountAmount: bigint;
    createdAt: Time;
    items: Array<OrderItem>;
    subtotal: bigint;
}
export type UserId = Principal;
export type TransactionId = bigint;
export type CouponId = bigint;
export type ProductId = bigint;
export type OrderId = bigint;
export interface UserProfile {
    referralCode: string;
    name: string;
    createdAt: Time;
    isMember: boolean;
    isActive: boolean;
    email: string;
    referredBy?: UserId;
    heroBalance: bigint;
    referralBalance: bigint;
}
export enum OrderStatus {
    pending = "pending",
    delivered = "delivered",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum WalletType {
    referral = "referral",
    hero = "hero"
}
export interface backendInterface {
    addProduct(name: string, category: string, price: bigint, stock: bigint, description: string): Promise<ProductId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteProduct(id: ProductId): Promise<void>;
    getAllCouponUsage(): Promise<Array<{
        userName: string;
        userEmail: string;
        coupon: Coupon;
    }>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<string>>;
    getCouponsUsedToday(): Promise<bigint>;
    getDashboardStats(): Promise<{
        totalOrders: bigint;
        totalCouponsIssued: bigint;
        totalCouponsUsed: bigint;
        totalUsers: bigint;
        totalMembers: bigint;
        totalRevenue: bigint;
    }>;
    getMe(): Promise<UserProfile | null>;
    getMyCoupons(): Promise<Array<Coupon>>;
    getMyOrders(): Promise<Array<Order>>;
    getMyReferralCode(): Promise<string>;
    getMyReferrals(): Promise<Array<UserProfile>>;
    getMyWallet(): Promise<{
        transactions: Array<WalletTransaction>;
        heroBalance: bigint;
        referralBalance: bigint;
    }>;
    getOrders(): Promise<Array<Order>>;
    getProducts(): Promise<Array<Product>>;
    getProductsByCategory(category: string): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUsers(): Promise<Array<UserProfile>>;
    getWalletTransactions(): Promise<Array<WalletTransaction>>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(items: Array<{
        productId: ProductId;
        quantity: bigint;
    }>, couponIds: Array<CouponId>): Promise<OrderId>;
    purchaseMembership(): Promise<void>;
    registerUser(name: string, email: string, password: string, referralCode: string | null): Promise<UserId>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleUserActive(userId: UserId): Promise<void>;
    updateOrderStatus(id: OrderId, status: OrderStatus): Promise<void>;
    updateProduct(id: ProductId, name: string | null, category: string | null, price: bigint | null, stock: bigint | null, description: string | null, isActive: boolean | null): Promise<void>;
}
