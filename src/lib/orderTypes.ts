export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
};

export type Order = {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  location: string;
  gps?: { lat: number; lng: number } | null;
  notes?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paystack_reference?: string;
};

export const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; next?: OrderStatus }> = {
  pending:   { label: 'Pending',   color: 'amber',   next: 'confirmed' },
  confirmed: { label: 'Confirmed', color: 'blue',    next: 'preparing' },
  preparing: { label: 'Preparing', color: 'purple',  next: 'ready' },
  ready:     { label: 'Ready',     color: 'teal',    next: 'delivered' },
  delivered: { label: 'Delivered', color: 'emerald', next: undefined },
  cancelled: { label: 'Cancelled', color: 'red',     next: undefined },
};
