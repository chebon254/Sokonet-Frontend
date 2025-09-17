import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export interface Driver {
  id: number;
  name: string;
  phone: string;
  email: string;
  vehicleType: string;
  vehicleNumber: string;
  status: 'available' | 'busy' | 'offline';
  currentLocation?: string;
  totalDeliveries: number;
  rating: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Delivery {
  id: number;
  orderId: number;
  driverId?: number;
  status: 'pending' | 'assigned' | 'in_transit' | 'delivered' | 'cancelled';
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  deliveryFee: number;
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  createdAt: string;
  updatedAt: string;
  Order: {
    id: number;
    orderNumber: string;
    totalAmount: number;
    status: string;
    Business: {
      id: number;
      name: string;
      address: string;
    };
  };
  Driver?: {
    id: number;
    name: string;
    phone: string;
    vehicleType: string;
    vehicleNumber: string;
  };
}

export interface DispatcherStats {
  pendingDeliveries: number;
  activeDeliveries: number;
  completedToday: number;
  totalDrivers: number;
  availableDrivers: number;
  averageDeliveryTime: string;
  totalRevenue: number;
}

interface DispatcherState {
  // Data
  deliveries: Delivery[];
  drivers: Driver[];
  stats: DispatcherStats | null;

  // Loading states
  deliveriesLoading: boolean;
  driversLoading: boolean;
  statsLoading: boolean;

  // Error handling
  error: string | null;
}

interface DispatcherActions {
  // Deliveries
  fetchDeliveries: (params?: { page?: number; limit?: number; status?: string }) => Promise<void>;
  assignDelivery: (deliveryId: number, driverId: number) => Promise<void>;
  updateDeliveryStatus: (deliveryId: number, status: string, notes?: string) => Promise<void>;

  // Drivers
  fetchDrivers: () => Promise<void>;
  updateDriverStatus: (driverId: number, status: string) => Promise<void>;

  // Stats
  fetchStats: () => Promise<void>;

  // Utility
  clearError: () => void;
  setError: (error: string) => void;
}

export const useDispatcherStore = create<DispatcherState & DispatcherActions>()(
  persist(
    (set, get) => ({
      // Initial state
      deliveries: [],
      drivers: [],
      stats: null,
      deliveriesLoading: false,
      driversLoading: false,
      statsLoading: false,
      error: null,

      // Deliveries
      fetchDeliveries: async (params = {}) => {
        try {
          set({ deliveriesLoading: true, error: null });
          const response = await api.get('/dispatcher/deliveries', { params });
          set({
            deliveries: response.data.deliveries || response.data,
            deliveriesLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch deliveries';
          set({ error: message, deliveriesLoading: false });
          toast.error(message);
        }
      },

      assignDelivery: async (deliveryId: number, driverId: number) => {
        try {
          const response = await api.post(`/dispatcher/deliveries/${deliveryId}/assign`, {
            driverId
          });

          // Update local state
          set(state => ({
            deliveries: state.deliveries.map(delivery =>
              delivery.id === deliveryId
                ? {
                    ...delivery,
                    driverId,
                    status: 'assigned',
                    Driver: response.data.driver || state.drivers.find(d => d.id === driverId)
                  }
                : delivery
            ),
            drivers: state.drivers.map(driver =>
              driver.id === driverId
                ? { ...driver, status: 'busy' as const }
                : driver
            )
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to assign delivery';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      updateDeliveryStatus: async (deliveryId: number, status: string, notes?: string) => {
        try {
          const response = await api.put(`/dispatcher/deliveries/${deliveryId}/status`, {
            status,
            notes
          });

          // Update local state
          set(state => ({
            deliveries: state.deliveries.map(delivery =>
              delivery.id === deliveryId
                ? {
                    ...delivery,
                    status: status as Delivery['status'],
                    actualDeliveryTime: status === 'delivered' ? new Date().toISOString() : delivery.actualDeliveryTime
                  }
                : delivery
            ),
            // Update driver status if delivery is completed
            drivers: status === 'delivered' || status === 'cancelled'
              ? state.drivers.map(driver => {
                  const delivery = state.deliveries.find(d => d.id === deliveryId);
                  return driver.id === delivery?.driverId
                    ? { ...driver, status: 'available' as const }
                    : driver;
                })
              : state.drivers
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to update delivery status';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      // Drivers
      fetchDrivers: async () => {
        try {
          set({ driversLoading: true, error: null });
          const response = await api.get('/dispatcher/drivers');
          set({
            drivers: response.data.drivers || response.data,
            driversLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch drivers';
          set({ error: message, driversLoading: false });
          toast.error(message);
        }
      },

      updateDriverStatus: async (driverId: number, status: string) => {
        try {
          await api.put(`/dispatcher/drivers/${driverId}/status`, { status });

          set(state => ({
            drivers: state.drivers.map(driver =>
              driver.id === driverId
                ? { ...driver, status: status as Driver['status'] }
                : driver
            )
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to update driver status';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      // Stats
      fetchStats: async () => {
        try {
          set({ statsLoading: true, error: null });
          const response = await api.get('/dispatcher/stats');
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

      // Utility
      clearError: () => set({ error: null }),
      setError: (error: string) => set({ error }),
    }),
    {
      name: 'dispatcher-store',
      partialize: (state) => ({
        // Only persist non-sensitive data
        drivers: state.drivers,
      }),
    }
  )
);