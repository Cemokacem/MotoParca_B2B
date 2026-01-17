// SAP B2B Portal Type Definitions

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DEALER';
  sapBpNumber?: string;
  dealer?: Dealer;
}

export interface Dealer {
  id: string;
  userId: string;
  companyName: string;
  taxId: string;
  taxOffice?: string;
  phone?: string;
  fax?: string;
  website?: string;
  sapCustomerId?: string;
  creditLimit?: number;
  discountRate: number;
  paymentTerms?: string;
  isActive: boolean;
  addresses?: Address[];
}

export interface Address {
  id: string;
  dealerId: string;
  title: string;
  addressType: 'SHIPPING' | 'BILLING' | 'BOTH';
  street: string;
  district?: string;
  city: string;
  postalCode?: string;
  country: string;
  contactPerson?: string;
  contactPhone?: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  categoryId: string;
  listPrice: number;
  dealerPrice: number;
  currency: string;
  stockQuantity: number;
  minOrderQty: number;
  unit: string;
  brand?: string;
  modelYear?: string;
  weight?: number;
  dimensions?: string;
  imageUrl?: string;
  sapMaterialNo?: string;
  isActive: boolean;
  category?: Category;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  addressId?: string;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  customerNote?: string;
  internalNote?: string;
  trackingNumber?: string;
  shippedAt?: string;
  deliveredAt?: string;
  sapOrderNumber?: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
  address?: Address;
  items?: OrderItem[];
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discountRate: number;
  totalPrice: number;
  product?: Product;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Beklemede',
  CONFIRMED: 'Onaylandı',
  PROCESSING: 'Hazırlanıyor',
  SHIPPED: 'Kargoda',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};
