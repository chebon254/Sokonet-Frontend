// Base types
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'business' | 'admin' | 'dispatcher' | 'scanner';
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Business {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  description?: string;
  logo?: string;
  businessType: 'company' | 'individual' | 'group';
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  businessId: number;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number; // in cents
  stock: number;
  sku?: string;
  image?: string;
  isActive: boolean;
  categoryId: number;
  businessId: number;
  Category?: Category;
  createdAt: string;
  updatedAt: string;
}

export interface QRCode {
  id: number;
  code: string;
  imageUrl: string;
  isActive: boolean;
  isAssigned: boolean;
  isPrinted: boolean;
  userId?: number;
  businessId: number;
  assignedAt?: string;
  createdAt: string;
  updatedAt: string;
  User?: User;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number; // price at time of order
  total: number;
  Product?: Product;
}

export interface Order {
  id: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: string;
  deliveryAddress?: string;
  notes?: string;
  userId: number;
  businessId: number;
  qrCodeId?: number;
  dispatcherId?: number;
  createdAt: string;
  updatedAt: string;
  OrderItems?: OrderItem[];
  User?: User;
  QRCode?: QRCode;
  Dispatcher?: User;
}

export interface Transaction {
  id: number;
  amount: number;
  type: 'purchase' | 'refund' | 'topup';
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: string;
  trackingId?: string;
  orderId?: number;
  userId: number;
  businessId?: number;
  reason?: string;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
  Order?: Order;
}

export interface Wallet {
  id: number;
  balance: number; // in cents
  userId: number;
  lastTopUpAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface BusinessRegistrationForm {
  businessType: 'company' | 'individual' | 'group';
  businessName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  address?: string;
  agreeToTerms: boolean;
}

export interface UserRegistrationForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

export interface ProductForm {
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
  sku?: string;
  isActive: boolean;
}

export interface CategoryForm {
  name: string;
  description?: string;
  isActive: boolean;
}

export interface OrderForm {
  items: Array<{
    productId: number;
    quantity: number;
    price?: number;
  }>;
  qrCodeId: number;
  paymentMethod?: string;
  deliveryAddress?: string;
  notes?: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current: number;
    total: number;
    count: number;
    perPage: number;
  };
}

// Dashboard types
export interface BusinessStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  activeQRCodes: number;
  monthlyGrowth: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  periodOrders: number;
  period: string;
}

export interface PaymentStats {
  totalRevenue: number;
  totalTransactions: number;
  paidTransactions: number;
  pendingTransactions: number;
  refundedAmount: number;
  periodRevenue: number;
  period: string;
  netRevenue: number;
}

export interface QRStats {
  totalQRCodes: number;
  assignedQRCodes: number;
  unassignedQRCodes: number;
  printedQRCodes: number;
  unprintedQRCodes: number;
  activeQRCodes: number;
  totalScans: number;
  avgScansPerCode: string;
}

// Chart data types
export interface ChartData {
  name: string;
  value: number;
  date?: string;
  [key: string]: any;
}

// Filter types
export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  isActive?: boolean;
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
  startDate?: string;
  endDate?: string;
  userId?: number;
  dispatcherId?: number;
}

export interface QRFilters {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  isAssigned?: boolean;
  isPrinted?: boolean;
}

export interface TransactionFilters {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  paymentMethod?: string;
}

// Upload types
export interface FileUploadResponse {
  fileUrl: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  category: string;
  subfolder?: string;
}

// Navigation types
export interface NavigationItem {
  name: string;
  href: string;
  icon: string;
  current?: boolean;
}

// Auth types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Store types
export interface BusinessStore {
  business: Business | null;
  products: Product[];
  categories: Category[];
  orders: Order[];
  staff: User[];
  qrCodes: QRCode[];
  stats: BusinessStats | null;
  isLoading: boolean;
}

export interface UserStore {
  profile: User | null;
  wallet: Wallet | null;
  orders: Order[];
  transactions: Transaction[];
  qrCode: QRCode | null;
  isLoading: boolean;
}

// Error types
export interface FormError {
  field?: string;
  message: string;
}

export interface ValidationError {
  [key: string]: string | string[];
}

// Component props types
export interface PageProps {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export interface LayoutProps {
  children: React.ReactNode;
  params?: { [key: string]: string };
}

// Utility types
export type UserRole = User['role'];
export type OrderStatus = Order['status'];
export type PaymentStatus = Order['paymentStatus'];
export type BusinessType = Business['businessType'];
export type TransactionType = Transaction['type'];
export type TransactionStatus = Transaction['status'];

// Component state types
export interface TableState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  sorting: {
    field: keyof T | null;
    direction: 'asc' | 'desc';
  };
  filters: Record<string, any>;
}

export interface FormState {
  isSubmitting: boolean;
  errors: ValidationError;
  isDirty: boolean;
}

// Date range type
export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}