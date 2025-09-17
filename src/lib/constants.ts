// App constants
export const APP_NAME = 'Sokonet';
export const APP_DESCRIPTION = 'Modern Restaurant Management System';

// API endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    VERIFY_EMAIL: '/auth/verify-email',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },

  // Business
  BUSINESS: {
    PROFILE: '/business/profile',
    STATS: '/business/stats',
  },

  // Products
  PRODUCTS: {
    LIST: '/products',
    CREATE: '/products',
    UPDATE: '/products',
    DELETE: '/products',
    CATEGORIES: '/products/categories',
    STOCK: '/products',
  },

  // QR Codes
  QR: {
    GENERATE: '/qr/generate',
    LIST: '/qr',
    ASSIGN: '/qr',
    PDF: '/qr/pdf',
    STATS: '/qr/stats',
  },

  // Orders
  ORDERS: {
    LIST: '/orders',
    CREATE: '/orders',
    UPDATE: '/orders',
    CANCEL: '/orders',
    STATS: '/orders/stats',
  },

  // Payments
  PAYMENTS: {
    INITIATE: '/payments/initiate',
    VERIFY: '/payments/verify',
    TRANSACTIONS: '/payments/transactions',
    REFUND: '/payments/refund',
    STATS: '/payments/stats',
  },

  // File Upload
  UPLOAD: {
    SINGLE: '/upload/single',
    MULTIPLE: '/upload/multiple',
    PRODUCT_IMAGE: '/upload/product',
    LOGO: '/upload/logo',
    DELETE: '/upload',
  },
} as const;

// User roles
export const USER_ROLES = {
  USER: 'user',
  BUSINESS: 'business',
  ADMIN: 'admin',
  DISPATCHER: 'dispatcher',
  SCANNER: 'scanner',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

// Order statuses
export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY: 'ready',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
} as const;

export type OrderStatus = typeof ORDER_STATUSES[keyof typeof ORDER_STATUSES];

// Payment statuses
export const PAYMENT_STATUSES = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
} as const;

export type PaymentStatus = typeof PAYMENT_STATUSES[keyof typeof PAYMENT_STATUSES];

// Business types
export const BUSINESS_TYPES = {
  COMPANY: 'company',
  INDIVIDUAL: 'individual',
  GROUP: 'group',
} as const;

export type BusinessType = typeof BUSINESS_TYPES[keyof typeof BUSINESS_TYPES];

// File upload constants
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  MAX_FILES: 5,
} as const;

// Pagination constants
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// QR Code constants
export const QR_CODE = {
  MAX_BULK_GENERATE: 100,
  MIN_BULK_GENERATE: 1,
  PDF_MAX_CODES: 50,
  DEFAULT_CODES_PER_ROW: 4,
} as const;

// Dashboard navigation items
export const DASHBOARD_NAVIGATION = {
  BUSINESS: [
    { name: 'Overview', href: '/dashboard/business', icon: 'BarChart3' },
    { name: 'Products', href: '/dashboard/business/products', icon: 'Package' },
    { name: 'Categories', href: '/dashboard/business/categories', icon: 'FolderOpen' },
    { name: 'Orders', href: '/dashboard/business/orders', icon: 'ShoppingCart' },
    { name: 'QR Codes', href: '/dashboard/business/qr-codes', icon: 'QrCode' },
    { name: 'Staff', href: '/dashboard/business/staff', icon: 'Users' },
    { name: 'Reports', href: '/dashboard/business/reports', icon: 'FileText' },
    { name: 'Settings', href: '/dashboard/business/settings', icon: 'Settings' },
  ],
  USER: [
    { name: 'Dashboard', href: '/dashboard/user', icon: 'Home' },
    { name: 'My QR Code', href: '/dashboard/user/qr-code', icon: 'QrCode' },
    { name: 'Wallet', href: '/dashboard/user/wallet', icon: 'Wallet' },
    { name: 'Orders', href: '/dashboard/user/orders', icon: 'ShoppingBag' },
    { name: 'Profile', href: '/dashboard/user/profile', icon: 'User' },
  ],
  ADMIN: [
    { name: 'Overview', href: '/dashboard/admin', icon: 'BarChart3' },
    { name: 'Businesses', href: '/dashboard/admin/businesses', icon: 'Building2' },
    { name: 'Users', href: '/dashboard/admin/users', icon: 'Users' },
    { name: 'Transactions', href: '/dashboard/admin/transactions', icon: 'CreditCard' },
    { name: 'Reports', href: '/dashboard/admin/reports', icon: 'FileText' },
    { name: 'Settings', href: '/dashboard/admin/settings', icon: 'Settings' },
  ],
  DISPATCHER: [
    { name: 'Dashboard', href: '/dashboard/dispatcher', icon: 'Home' },
    { name: 'Create Order', href: '/dashboard/dispatcher/create-order', icon: 'Plus' },
    { name: 'Order Queue', href: '/dashboard/dispatcher/orders', icon: 'List' },
    { name: 'Customers', href: '/dashboard/dispatcher/customers', icon: 'Users' },
    { name: 'Scanner', href: '/dashboard/dispatcher/scanner', icon: 'ScanLine' },
  ],
  SCANNER: [
    { name: 'Dashboard', href: '/dashboard/scanner', icon: 'Home' },
    { name: 'Assign QR Codes', href: '/dashboard/scanner/assign', icon: 'QrCode' },
    { name: 'Customer Registration', href: '/dashboard/scanner/register', icon: 'UserPlus' },
    { name: 'QR Code Management', href: '/dashboard/scanner/manage', icon: 'Settings' },
  ],
} as const;

// Theme colors
export const THEME_COLORS = {
  PRIMARY: 'hsl(221.2 83.2% 53.3%)',
  SECONDARY: 'hsl(210 40% 98%)',
  SUCCESS: 'hsl(142.1 76.2% 36.3%)',
  WARNING: 'hsl(47.9 95.8% 53.1%)',
  ERROR: 'hsl(0 84.2% 60.2%)',
  INFO: 'hsl(204.4 98% 63.9%)',
} as const;

// Currency settings
export const CURRENCY = {
  CODE: 'KES',
  SYMBOL: 'KSh',
  LOCALE: 'en-KE',
} as const;

// Date formats
export const DATE_FORMATS = {
  SHORT: 'MMM dd',
  MEDIUM: 'MMM dd, yyyy',
  LONG: 'MMMM dd, yyyy',
  TIME: 'HH:mm',
  DATETIME: 'MMM dd, yyyy HH:mm',
} as const;

// Validation patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^(\+254|0)[17][0-9]{8}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
} as const;

// Feature flags
export const FEATURES = {
  DARK_MODE: process.env.NEXT_PUBLIC_ENABLE_DARK_MODE === 'true',
  PWA: process.env.NEXT_PUBLIC_ENABLE_PWA === 'true',
  ANALYTICS: process.env.NODE_ENV === 'production',
  ERROR_REPORTING: process.env.NODE_ENV === 'production',
} as const;