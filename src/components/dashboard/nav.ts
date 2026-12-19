import { BadgeCheck, BarChart3, ClipboardList, CreditCard, FolderTree, Heart, LayoutDashboard, ListChecks, Package, PackagePlus, ReceiptText, ShoppingBag, Star, Store, UserRound, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

export const USER_NAV: NavGroup[] = [
  { label: "Overview", items: [{ href: "/dashboard/user", label: "Dashboard", icon: LayoutDashboard, exact: true }] },
  {
    label: "Shopping",
    items: [
      { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
      { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
      { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
      { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
      { href: "/dashboard/user/profile", label: "Profile", icon: UserRound },
    ],
  },
];

export const SELLER_NAV: NavGroup[] = [
  { label: "Overview", items: [{ href: "/dashboard/seller", label: "Dashboard", icon: LayoutDashboard, exact: true }] },
  {
    label: "Shop",
    items: [
      { href: "/dashboard/seller/listings", label: "My Listings", icon: ListChecks, exact: true },
      { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PackagePlus },
      { href: "/dashboard/seller/sales", label: "My Sales", icon: ShoppingBag },
      { href: "/dashboard/seller/payments", label: "Sales Payments", icon: ReceiptText },
      { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
    ],
  },
  {
    label: "Buying",
    items: [
      { href: "/dashboard/seller/purchases", label: "My Purchases", icon: Package },
      { href: "/dashboard/seller/wishlist", label: "Wishlist", icon: Heart },
    ],
  },
  { label: "Account", items: [{ href: "/dashboard/seller/profile", label: "Profile", icon: UserRound }] },
];

export const PENDING_SELLER_NAV: NavGroup[] = [
  { label: "Your shop", items: [{ href: "/dashboard/seller", label: "Application status", icon: BadgeCheck, exact: true }] },
  {
    label: "Buying",
    items: [
      { href: "/dashboard/seller/purchases", label: "My Purchases", icon: Package },
      { href: "/dashboard/seller/wishlist", label: "Wishlist", icon: Heart },
    ],
  },
  { label: "Account", items: [{ href: "/dashboard/seller/profile", label: "Profile", icon: UserRound }] },
];

export const ADMIN_NAV: NavGroup[] = [
  { label: "Overview", items: [{ href: "/dashboard/admin", label: "Dashboard", icon: BarChart3, exact: true }] },
  {
    label: "People",
    items: [
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/sellers", label: "Sellers", icon: Store },
    ],
  },
  {
    label: "Marketplace",
    items: [
      { href: "/dashboard/admin/listings", label: "Listings", icon: ClipboardList },
      { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
    ],
  },
  {
    label: "Money",
    items: [
      { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    ],
  },
];
