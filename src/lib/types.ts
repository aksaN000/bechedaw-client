export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export type SellerSnapshot = { name: string; businessName: string | null; image: string | null };

export type Category = { _id: string; name: string; slug: string; description: string; image: string; isActive: boolean; createdAt: string; listingCount?: number };

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  previousPrice?: number | null;
  categoryId: string;
  category: { name: string; slug: string };
  condition: Condition;
  location: string;
  sellerId: string;
  seller: SellerSnapshot;
  status: ListingStatus;
  rejectionReason?: string | null;
  isFeatured: boolean;
  views: number;
  holdUntil?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ListingDetail = Listing & {
  sellerInfo: { _id: string; name: string; businessName: string | null; image: string | null; memberSince: string; rating: number; reviews: number } | null;
  related: Listing[];
};

export type UserProfile = {
  _id: string;
  name: string;
  email: string;
  profileImage: string | null;
  phone: string | null;
  address: string | null;
  role: Role;
  sellerStatus: SellerStatus | null;
  businessName: string | null;
  businessDescription: string | null;
  isBanned?: boolean;
  sellerSuspended?: boolean;
  suspendReason?: string | null;
  createdAt: string;
};

export type OrderEvent = { status: OrderStatus | "placed" | "reviewed"; at: string; note: string };
export type ShippingAddress = { name: string; phone: string; address: string; city: string };

export type Order = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listing: { title: string; image: string; price: number; condition: Condition };
  buyer: { name: string; email: string };
  seller: SellerSnapshot;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  holdUntil?: string | null;
  reviewed?: boolean;
  cancelReason?: string | null;
  timeline: OrderEvent[];
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  _id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  listingTitle: string;
  transactionId: string;
  amount: number;
  method: string;
  status: "pending" | "paid" | "failed" | "refunded";
  refundedAt?: string | null;
  createdAt: string;
};

export type Review = {
  _id: string;
  orderId: string;
  reviewerId: string;
  reviewer: { name: string; image: string | null };
  sellerId: string;
  listingId: string;
  listing: { title: string; image: string };
  rating: number;
  comment: string;
  removed?: boolean;
  removedReason?: string | null;
  createdAt: string;
};

export type OrderDetail = Order & { side: "buyer" | "seller" | "admin"; payment: Payment | null; review: Review | null; canReview: boolean };

export type SellerApplication = {
  _id: string;
  userId: string;
  applicant: { name: string; email: string };
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  rejectionReason?: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type Notification = { _id: string; type: string; message: string; link: string; read: boolean; createdAt: string };

export type AssistantCard = { id: string; title: string; price: number; previousPrice: number | null; condition: Condition; location: string; image: string | null; seller: string };
export type AssistantReply = { reply: string; cards: AssistantCard[]; next: string[] };
