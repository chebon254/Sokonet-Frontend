import { create } from 'zustand';
import api, { apiUtils } from '@/lib/api';
import {
  Business,
  Product,
  Category,
  Order,
  QRCode,
  User,
  BusinessStats,
  ProductForm,
  CategoryForm,
  ProductFilters,
  OrderFilters,
  QRFilters,
  PaginatedResponse,
} from '@/types';

interface BusinessState {
  // Data
  business: Business | null;
  products: Product[];
  categories: Category[];
  orders: Order[];
  staff: User[];
  qrCodes: QRCode[];
  stats: BusinessStats | null;

  // UI State
  isLoading: boolean;
  productsLoading: boolean;
  categoriesLoading: boolean;
  ordersLoading: boolean;
  qrCodesLoading: boolean;
  error: string | null;

  // Pagination
  productsPagination: { page: number; total: number; limit: number };
  ordersPagination: { page: number; total: number; limit: number };
  qrCodesPagination: { page: number; total: number; limit: number };
}

interface BusinessActions {
  // Business Profile
  fetchBusinessProfile: () => Promise<void>;
  updateBusinessProfile: (data: Partial<Business>) => Promise<void>;
  fetchBusinessStats: () => Promise<void>;

  // Products
  fetchProducts: (filters?: ProductFilters) => Promise<void>;
  createProduct: (data: ProductForm) => Promise<Product>;
  updateProduct: (id: number, data: Partial<ProductForm>) => Promise<Product>;
  deleteProduct: (id: number) => Promise<void>;
  updateProductStock: (id: number, stock: number) => Promise<void>;

  // Categories
  fetchCategories: () => Promise<void>;
  createCategory: (data: CategoryForm) => Promise<Category>;
  updateCategory: (id: number, data: Partial<CategoryForm>) => Promise<Category>;
  deleteCategory: (id: number) => Promise<void>;

  // Orders
  fetchOrders: (filters?: OrderFilters) => Promise<void>;
  updateOrderStatus: (id: number, status: string) => Promise<Order>;
  cancelOrder: (id: number, reason?: string) => Promise<void>;

  // QR Codes
  fetchQRCodes: (filters?: QRFilters) => Promise<void>;
  generateQRCodes: (quantity: number) => Promise<QRCode[]>;
  assignQRCode: (qrCodeId: number, userId: number) => Promise<void>;
  generateQRCodesPDF: (qrCodeIds: number[], options?: any) => Promise<{ pdfUrl: string }>;

  // Staff
  fetchStaff: () => Promise<void>;
  createStaff: (data: any) => Promise<User>;
  updateStaff: (id: number, data: any) => Promise<User>;
  deleteStaff: (id: number) => Promise<void>;

  // Utility
  clearError: () => void;
  setError: (error: string) => void;
}

export const useBusinessStore = create<BusinessState & BusinessActions>((set, get) => ({
  // Initial State
  business: null,
  products: [],
  categories: [],
  orders: [],
  staff: [],
  qrCodes: [],
  stats: null,

  isLoading: false,
  productsLoading: false,
  categoriesLoading: false,
  ordersLoading: false,
  qrCodesLoading: false,
  error: null,

  productsPagination: { page: 1, total: 0, limit: 20 },
  ordersPagination: { page: 1, total: 0, limit: 20 },
  qrCodesPagination: { page: 1, total: 0, limit: 20 },

  // Business Profile Actions
  fetchBusinessProfile: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await api.get('/business/profile');
      const business = response.data.data.business;

      set({ business, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch business profile';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateBusinessProfile: async (data: Partial<Business>) => {
    try {
      set({ isLoading: true, error: null });

      const response = await api.put('/business/profile', data);
      const business = response.data.data.business;

      set({ business, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update business profile';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  fetchBusinessStats: async () => {
    try {
      const response = await api.get('/business/stats');
      const stats = response.data.data;

      set({ stats });
    } catch (error: any) {
      console.error('Failed to fetch business stats:', error);
    }
  },

  // Products Actions
  fetchProducts: async (filters: ProductFilters = {}) => {
    try {
      set({ productsLoading: true, error: null });

      const params = apiUtils.getPaginationParams(filters.page, filters.limit, filters);
      const queryString = apiUtils.buildQueryString(params);

      const response = await api.get(`/products?${queryString}`);
      const { products, pagination } = response.data.data;

      set({
        products,
        productsPagination: {
          page: pagination.current,
          total: pagination.total,
          limit: pagination.perPage,
        },
        productsLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch products';
      set({ error: message, productsLoading: false });
      throw error;
    }
  },

  createProduct: async (data: ProductForm) => {
    try {
      const response = await api.post('/products', data);
      const product = response.data.data.product;

      set((state) => ({
        products: [product, ...state.products],
      }));

      return product;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create product';
      set({ error: message });
      throw error;
    }
  },

  updateProduct: async (id: number, data: Partial<ProductForm>) => {
    try {
      const response = await api.put(`/products/${id}`, data);
      const product = response.data.data.product;

      set((state) => ({
        products: state.products.map((p) => (p.id === id ? product : p)),
      }));

      return product;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update product';
      set({ error: message });
      throw error;
    }
  },

  deleteProduct: async (id: number) => {
    try {
      await api.delete(`/products/${id}`);

      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete product';
      set({ error: message });
      throw error;
    }
  },

  updateProductStock: async (id: number, stock: number) => {
    try {
      const response = await api.patch(`/products/${id}/stock`, { stock });
      const product = response.data.data.product;

      set((state) => ({
        products: state.products.map((p) => (p.id === id ? product : p)),
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update stock';
      set({ error: message });
      throw error;
    }
  },

  // Categories Actions
  fetchCategories: async () => {
    try {
      set({ categoriesLoading: true, error: null });

      const response = await api.get('/products/categories');
      const categories = response.data.data.categories;

      set({ categories, categoriesLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch categories';
      set({ error: message, categoriesLoading: false });
      throw error;
    }
  },

  createCategory: async (data: CategoryForm) => {
    try {
      const response = await api.post('/products/categories', data);
      const category = response.data.data.category;

      set((state) => ({
        categories: [category, ...state.categories],
      }));

      return category;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create category';
      set({ error: message });
      throw error;
    }
  },

  updateCategory: async (id: number, data: Partial<CategoryForm>) => {
    try {
      const response = await api.put(`/products/categories/${id}`, data);
      const category = response.data.data.category;

      set((state) => ({
        categories: state.categories.map((c) => (c.id === id ? category : c)),
      }));

      return category;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update category';
      set({ error: message });
      throw error;
    }
  },

  deleteCategory: async (id: number) => {
    try {
      await api.delete(`/products/categories/${id}`);

      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete category';
      set({ error: message });
      throw error;
    }
  },

  // Orders Actions
  fetchOrders: async (filters: OrderFilters = {}) => {
    try {
      set({ ordersLoading: true, error: null });

      const params = apiUtils.getPaginationParams(filters.page, filters.limit, filters);
      const queryString = apiUtils.buildQueryString(params);

      const response = await api.get(`/orders?${queryString}`);
      const { orders, pagination } = response.data.data;

      set({
        orders,
        ordersPagination: {
          page: pagination.current,
          total: pagination.total,
          limit: pagination.perPage,
        },
        ordersLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch orders';
      set({ error: message, ordersLoading: false });
      throw error;
    }
  },

  updateOrderStatus: async (id: number, status: string) => {
    try {
      const response = await api.patch(`/orders/${id}/status`, { status });
      const order = response.data.data.order;

      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? order : o)),
      }));

      return order;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update order status';
      set({ error: message });
      throw error;
    }
  },

  cancelOrder: async (id: number, reason?: string) => {
    try {
      await api.patch(`/orders/${id}/cancel`, { reason });

      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'cancelled' as const } : o
        ),
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to cancel order';
      set({ error: message });
      throw error;
    }
  },

  // QR Codes Actions
  fetchQRCodes: async (filters: QRFilters = {}) => {
    try {
      set({ qrCodesLoading: true, error: null });

      const params = apiUtils.getPaginationParams(filters.page, filters.limit, filters);
      const queryString = apiUtils.buildQueryString(params);

      const response = await api.get(`/qr?${queryString}`);
      const { qrCodes, pagination } = response.data.data;

      set({
        qrCodes,
        qrCodesPagination: {
          page: pagination.current,
          total: pagination.total,
          limit: pagination.perPage,
        },
        qrCodesLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch QR codes';
      set({ error: message, qrCodesLoading: false });
      throw error;
    }
  },

  generateQRCodes: async (quantity: number) => {
    try {
      const response = await api.post('/qr/generate', { quantity });
      const qrCodes = response.data.data.qrCodes;

      set((state) => ({
        qrCodes: [...qrCodes, ...state.qrCodes],
      }));

      return qrCodes;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to generate QR codes';
      set({ error: message });
      throw error;
    }
  },

  assignQRCode: async (qrCodeId: number, userId: number) => {
    try {
      await api.patch(`/qr/${qrCodeId}/assign`, { userId });

      set((state) => ({
        qrCodes: state.qrCodes.map((qr) =>
          qr.id === qrCodeId ? { ...qr, isAssigned: true, userId } : qr
        ),
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to assign QR code';
      set({ error: message });
      throw error;
    }
  },

  generateQRCodesPDF: async (qrCodeIds: number[], options = {}) => {
    try {
      const response = await api.post('/qr/pdf', {
        qrCodeIds,
        ...options,
      });

      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to generate PDF';
      set({ error: message });
      throw error;
    }
  },

  // Staff Actions
  fetchStaff: async () => {
    try {
      // Note: This endpoint might need to be adjusted based on the actual API
      const response = await api.get('/business/staff');
      const staff = response.data.data.staff || [];

      set({ staff });
    } catch (error: any) {
      console.error('Failed to fetch staff:', error);
    }
  },

  createStaff: async (data: any) => {
    try {
      const response = await api.post('/business/staff', data);
      const staff = response.data.data.staff;

      set((state) => ({
        staff: [staff, ...state.staff],
      }));

      return staff;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create staff';
      set({ error: message });
      throw error;
    }
  },

  updateStaff: async (id: number, data: any) => {
    try {
      const response = await api.put(`/business/staff/${id}`, data);
      const staff = response.data.data.staff;

      set((state) => ({
        staff: state.staff.map((s) => (s.id === id ? staff : s)),
      }));

      return staff;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update staff';
      set({ error: message });
      throw error;
    }
  },

  deleteStaff: async (id: number) => {
    try {
      await api.delete(`/business/staff/${id}`);

      set((state) => ({
        staff: state.staff.filter((s) => s.id !== id),
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete staff';
      set({ error: message });
      throw error;
    }
  },

  // Utility Actions
  clearError: () => set({ error: null }),
  setError: (error: string) => set({ error }),
}));

// Selector hooks for better performance
export const useBusiness = () => useBusinessStore((state) => ({
  business: state.business,
  stats: state.stats,
  isLoading: state.isLoading,
  error: state.error,
}));

export const useProducts = () => useBusinessStore((state) => ({
  products: state.products,
  categories: state.categories,
  productsLoading: state.productsLoading,
  categoriesLoading: state.categoriesLoading,
  productsPagination: state.productsPagination,
}));

export const useOrders = () => useBusinessStore((state) => ({
  orders: state.orders,
  ordersLoading: state.ordersLoading,
  ordersPagination: state.ordersPagination,
}));

export const useQRCodes = () => useBusinessStore((state) => ({
  qrCodes: state.qrCodes,
  qrCodesLoading: state.qrCodesLoading,
  qrCodesPagination: state.qrCodesPagination,
}));

export const useStaff = () => useBusinessStore((state) => ({
  staff: state.staff,
}));