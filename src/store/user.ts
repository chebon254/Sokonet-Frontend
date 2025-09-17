import { create } from 'zustand';
import api, { apiUtils } from '@/lib/api';
import {
  User,
  Wallet,
  Order,
  Transaction,
  QRCode,
  OrderFilters,
  TransactionFilters,
} from '@/types';

interface UserState {
  // Data
  profile: User | null;
  wallet: Wallet | null;
  orders: Order[];
  transactions: Transaction[];
  qrCode: QRCode | null;

  // UI State
  isLoading: boolean;
  ordersLoading: boolean;
  transactionsLoading: boolean;
  walletLoading: boolean;
  error: string | null;

  // Pagination
  ordersPagination: { page: number; total: number; limit: number };
  transactionsPagination: { page: number; total: number; limit: number };
}

interface UserActions {
  // Profile
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;

  // Wallet
  fetchWallet: () => Promise<void>;
  topUpWallet: (amount: number) => Promise<{ paymentUrl: string; trackingId: string }>;
  refreshWallet: () => Promise<void>;

  // Orders
  fetchOrders: (filters?: OrderFilters) => Promise<void>;
  createOrder: (orderData: any) => Promise<Order>;
  cancelOrder: (orderId: number, reason?: string) => Promise<void>;

  // Transactions
  fetchTransactions: (filters?: TransactionFilters) => Promise<void>;

  // QR Code
  fetchQRCode: () => Promise<void>;

  // Utility
  clearError: () => void;
  setError: (error: string) => void;
}

export const useUserStore = create<UserState & UserActions>((set, get) => ({
  // Initial State
  profile: null,
  wallet: null,
  orders: [],
  transactions: [],
  qrCode: null,

  isLoading: false,
  ordersLoading: false,
  transactionsLoading: false,
  walletLoading: false,
  error: null,

  ordersPagination: { page: 1, total: 0, limit: 20 },
  transactionsPagination: { page: 1, total: 0, limit: 20 },

  // Profile Actions
  fetchProfile: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await api.get('/user/profile');
      const profile = response.data.data.user || response.data.data.profile;

      set({ profile, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch profile';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateProfile: async (data: Partial<User>) => {
    try {
      set({ isLoading: true, error: null });

      const response = await api.put('/user/profile', data);
      const profile = response.data.data.user || response.data.data.profile;

      set({ profile, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update profile';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  // Wallet Actions
  fetchWallet: async () => {
    try {
      set({ walletLoading: true, error: null });

      const response = await api.get('/user/wallet');
      const wallet = response.data.data.wallet;

      set({ wallet, walletLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch wallet';
      set({ error: message, walletLoading: false });
      console.error('Wallet fetch error:', error);
    }
  },

  topUpWallet: async (amount: number) => {
    try {
      set({ walletLoading: true, error: null });

      const response = await api.post('/user/wallet/topup', { amount });
      const { paymentUrl, trackingId } = response.data.data;

      set({ walletLoading: false });

      return { paymentUrl, trackingId };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to initiate top-up';
      set({ error: message, walletLoading: false });
      throw error;
    }
  },

  refreshWallet: async () => {
    try {
      const response = await api.get('/user/wallet');
      const wallet = response.data.data.wallet;

      set({ wallet });
    } catch (error: any) {
      console.error('Failed to refresh wallet:', error);
    }
  },

  // Orders Actions
  fetchOrders: async (filters: OrderFilters = {}) => {
    try {
      set({ ordersLoading: true, error: null });

      const params = apiUtils.getPaginationParams(filters.page, filters.limit, filters);
      const queryString = apiUtils.buildQueryString(params);

      const response = await api.get(`/user/orders?${queryString}`);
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

  createOrder: async (orderData: any) => {
    try {
      const response = await api.post('/orders', orderData);
      const order = response.data.data.order;

      set((state) => ({
        orders: [order, ...state.orders],
      }));

      // Refresh wallet after order creation
      get().refreshWallet();

      return order;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create order';
      set({ error: message });
      throw error;
    }
  },

  cancelOrder: async (orderId: number, reason?: string) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`, { reason });

      set((state) => ({
        orders: state.orders.map((order) =>
          order.id === orderId ? { ...order, status: 'cancelled' as const } : order
        ),
      }));

      // Refresh wallet after order cancellation
      get().refreshWallet();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to cancel order';
      set({ error: message });
      throw error;
    }
  },

  // Transactions Actions
  fetchTransactions: async (filters: TransactionFilters = {}) => {
    try {
      set({ transactionsLoading: true, error: null });

      const params = apiUtils.getPaginationParams(filters.page, filters.limit, filters);
      const queryString = apiUtils.buildQueryString(params);

      const response = await api.get(`/user/transactions?${queryString}`);
      const { transactions, pagination } = response.data.data;

      set({
        transactions,
        transactionsPagination: {
          page: pagination.current,
          total: pagination.total,
          limit: pagination.perPage,
        },
        transactionsLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch transactions';
      set({ error: message, transactionsLoading: false });
      throw error;
    }
  },

  // QR Code Actions
  fetchQRCode: async () => {
    try {
      const response = await api.get('/user/qr-code');
      const qrCode = response.data.data.qrCode;

      set({ qrCode });
    } catch (error: any) {
      console.error('Failed to fetch QR code:', error);
      // Don't set error state as QR code might not exist yet
    }
  },

  // Utility Actions
  clearError: () => set({ error: null }),
  setError: (error: string) => set({ error }),
}));

// Selector hooks for better performance
export const useUserProfile = () => useUserStore((state) => ({
  profile: state.profile,
  isLoading: state.isLoading,
  error: state.error,
}));

export const useWallet = () => useUserStore((state) => ({
  wallet: state.wallet,
  walletLoading: state.walletLoading,
}));

export const useUserOrders = () => useUserStore((state) => ({
  orders: state.orders,
  ordersLoading: state.ordersLoading,
  ordersPagination: state.ordersPagination,
}));

export const useUserTransactions = () => useUserStore((state) => ({
  transactions: state.transactions,
  transactionsLoading: state.transactionsLoading,
  transactionsPagination: state.transactionsPagination,
}));

export const useUserQRCode = () => useUserStore((state) => ({
  qrCode: state.qrCode,
}));