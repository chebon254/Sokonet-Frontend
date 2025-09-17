import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export interface AdminUser {
  id: number;
  name?: string;
  email: string;
  phone?: string;
  role: 'user' | 'business' | 'admin' | 'dispatcher' | 'scanner';
  status: 'active' | 'inactive' | 'suspended';
  isVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBusiness {
  id: number;
  name: string;
  email: string;
  phone?: string;
  description?: string;
  address?: string;
  logo?: string;
  status: 'active' | 'pending' | 'suspended' | 'rejected';
  isVerified: boolean;
  totalOrders: number;
  totalRevenue: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalBusinesses: number;
  totalOrders: number;
  totalRevenue: number;
  activeUsers: number;
  activeBusinesses: number;
  pendingBusinesses: number;
  recentUsers?: AdminUser[];
  pendingBusinesses?: AdminBusiness[];
}

export interface SystemHealth {
  database: {
    status: 'healthy' | 'warning' | 'critical';
    responseTime: string;
    activeConnections: number;
  };
  api: {
    status: 'healthy' | 'warning' | 'critical';
    uptime: string;
    cpuUsage: string;
    memoryUsage: string;
  };
  storage: {
    status: 'healthy' | 'warning' | 'critical';
    usedSpace: string;
    availableSpace: string;
  };
}

interface AdminState {
  // Data
  users: AdminUser[];
  businesses: AdminBusiness[];
  stats: AdminStats | null;
  systemHealth: SystemHealth | null;

  // Loading states
  usersLoading: boolean;
  businessesLoading: boolean;
  statsLoading: boolean;
  systemHealthLoading: boolean;

  // Error handling
  error: string | null;
}

interface AdminActions {
  // Users
  fetchUsers: (params?: { page?: number; limit?: number; status?: string }) => Promise<void>;
  updateUserStatus: (userId: number, status: string) => Promise<void>;
  deleteUser: (userId: number) => Promise<void>;

  // Businesses
  fetchBusinesses: (params?: { page?: number; limit?: number; status?: string }) => Promise<void>;
  updateBusinessStatus: (businessId: number, status: string) => Promise<void>;
  deleteBusiness: (businessId: number) => Promise<void>;

  // Stats & Health
  fetchStats: () => Promise<void>;
  fetchSystemHealth: () => Promise<void>;

  // Utility
  clearError: () => void;
  setError: (error: string) => void;
}

export const useAdminStore = create<AdminState & AdminActions>()(
  persist(
    (set, get) => ({
      // Initial state
      users: [],
      businesses: [],
      stats: null,
      systemHealth: null,
      usersLoading: false,
      businessesLoading: false,
      statsLoading: false,
      systemHealthLoading: false,
      error: null,

      // Users
      fetchUsers: async (params = {}) => {
        try {
          set({ usersLoading: true, error: null });
          const response = await api.get('/admin/users', { params });
          set({
            users: response.data.users || response.data,
            usersLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch users';
          set({ error: message, usersLoading: false });
          toast.error(message);
        }
      },

      updateUserStatus: async (userId: number, status: string) => {
        try {
          await api.put(`/admin/users/${userId}/status`, { status });

          // Update local state
          set(state => ({
            users: state.users.map(user =>
              user.id === userId
                ? { ...user, status: status as AdminUser['status'] }
                : user
            )
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to update user status';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      deleteUser: async (userId: number) => {
        try {
          await api.delete(`/admin/users/${userId}`);

          // Remove from local state
          set(state => ({
            users: state.users.filter(user => user.id !== userId)
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to delete user';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      // Businesses
      fetchBusinesses: async (params = {}) => {
        try {
          set({ businessesLoading: true, error: null });
          const response = await api.get('/admin/businesses', { params });
          set({
            businesses: response.data.businesses || response.data,
            businessesLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch businesses';
          set({ error: message, businessesLoading: false });
          toast.error(message);
        }
      },

      updateBusinessStatus: async (businessId: number, status: string) => {
        try {
          await api.put(`/admin/businesses/${businessId}/status`, { status });

          // Update local state
          set(state => ({
            businesses: state.businesses.map(business =>
              business.id === businessId
                ? { ...business, status: status as AdminBusiness['status'] }
                : business
            )
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to update business status';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      deleteBusiness: async (businessId: number) => {
        try {
          await api.delete(`/admin/businesses/${businessId}`);

          // Remove from local state
          set(state => ({
            businesses: state.businesses.filter(business => business.id !== businessId)
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to delete business';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      // Stats & Health
      fetchStats: async () => {
        try {
          set({ statsLoading: true, error: null });
          const response = await api.get('/admin/stats');
          set({
            stats: response.data,
            statsLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch stats';
          set({ error: message, statsLoading: false });
          // Don't show toast for stats errors as they're not critical
        }
      },

      fetchSystemHealth: async () => {
        try {
          set({ systemHealthLoading: true, error: null });
          const response = await api.get('/admin/system-health');
          set({
            systemHealth: response.data,
            systemHealthLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch system health';
          set({ error: message, systemHealthLoading: false });
          // Don't show toast for health check errors as they're not critical
        }
      },

      // Utility
      clearError: () => set({ error: null }),
      setError: (error: string) => set({ error }),
    }),
    {
      name: 'admin-store',
      partialize: (state) => ({
        // Only persist non-sensitive data
        stats: state.stats,
      }),
    }
  )
);