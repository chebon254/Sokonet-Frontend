import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export interface QRCodeAssignment {
  id: number;
  code: string;
  businessId: number;
  isAssigned: boolean;
  assignedCustomerName?: string;
  assignedCustomerPhone?: string;
  tableNumber?: string;
  assignedAt?: string;
  lastScannedAt?: string;
  scanCount: number;
  isActive: boolean;
  imageUrl: string;
  createdAt: string;
  Business?: {
    id: number;
    name: string;
    logo?: string;
  };
}

export interface ScanSession {
  id: number;
  qrCodeId: number;
  customerName?: string;
  customerPhone?: string;
  tableNumber?: string;
  scannedAt: string;
  status: 'active' | 'completed' | 'abandoned';
  sessionDuration?: number;
  ordersPlaced?: number;
  QRCode: {
    id: number;
    code: string;
    Business: {
      id: number;
      name: string;
    };
  };
}

export interface ScannerStats {
  totalQRCodes: number;
  assignedQRCodes: number;
  availableQRCodes: number;
  totalScansToday: number;
  totalScansThisWeek: number;
  activeSessions: number;
  avgSessionDuration: string;
}

interface ScannerState {
  // Data
  qrCodes: QRCodeAssignment[];
  scannedSessions: ScanSession[];
  stats: ScannerStats | null;

  // Loading states
  qrCodesLoading: boolean;
  sessionsLoading: boolean;
  statsLoading: boolean;

  // Error handling
  error: string | null;
}

interface ScannerActions {
  // QR Codes
  fetchQRCodes: (params?: { page?: number; limit?: number; businessId?: number }) => Promise<void>;
  assignQRCode: (qrCodeId: number, data: {
    customerName: string;
    customerPhone: string;
    tableNumber?: string;
  }) => Promise<void>;
  unassignQRCode: (qrCodeId: number) => Promise<void>;

  // Scan Sessions
  fetchScannedSessions: (params?: { page?: number; limit?: number }) => Promise<void>;
  recordScan: (qrCodeId: number, customerData?: {
    customerName?: string;
    customerPhone?: string;
  }) => Promise<void>;

  // Stats
  fetchStats: () => Promise<void>;

  // Utility
  clearError: () => void;
  setError: (error: string) => void;
}

export const useScannerStore = create<ScannerState & ScannerActions>()(
  persist(
    (set, get) => ({
      // Initial state
      qrCodes: [],
      scannedSessions: [],
      stats: null,
      qrCodesLoading: false,
      sessionsLoading: false,
      statsLoading: false,
      error: null,

      // QR Codes
      fetchQRCodes: async (params = {}) => {
        try {
          set({ qrCodesLoading: true, error: null });
          const response = await api.get('/scanner/qr-codes', { params });
          set({
            qrCodes: response.data.qrCodes || response.data,
            qrCodesLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch QR codes';
          set({ error: message, qrCodesLoading: false });
          toast.error(message);
        }
      },

      assignQRCode: async (qrCodeId: number, data: {
        customerName: string;
        customerPhone: string;
        tableNumber?: string;
      }) => {
        try {
          const response = await api.post(`/scanner/qr-codes/${qrCodeId}/assign`, data);

          // Update local state
          set(state => ({
            qrCodes: state.qrCodes.map(qrCode =>
              qrCode.id === qrCodeId
                ? {
                    ...qrCode,
                    isAssigned: true,
                    assignedCustomerName: data.customerName,
                    assignedCustomerPhone: data.customerPhone,
                    tableNumber: data.tableNumber,
                    assignedAt: new Date().toISOString()
                  }
                : qrCode
            )
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to assign QR code';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      unassignQRCode: async (qrCodeId: number) => {
        try {
          await api.post(`/scanner/qr-codes/${qrCodeId}/unassign`);

          // Update local state
          set(state => ({
            qrCodes: state.qrCodes.map(qrCode =>
              qrCode.id === qrCodeId
                ? {
                    ...qrCode,
                    isAssigned: false,
                    assignedCustomerName: undefined,
                    assignedCustomerPhone: undefined,
                    tableNumber: undefined,
                    assignedAt: undefined
                  }
                : qrCode
            )
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to unassign QR code';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      // Scan Sessions
      fetchScannedSessions: async (params = {}) => {
        try {
          set({ sessionsLoading: true, error: null });
          const response = await api.get('/scanner/sessions', { params });
          set({
            scannedSessions: response.data.sessions || response.data,
            sessionsLoading: false
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to fetch scan sessions';
          set({ error: message, sessionsLoading: false });
          toast.error(message);
        }
      },

      recordScan: async (qrCodeId: number, customerData?: {
        customerName?: string;
        customerPhone?: string;
      }) => {
        try {
          const response = await api.post('/scanner/record-scan', {
            qrCodeId,
            ...customerData
          });

          // Update scan count in local state
          set(state => ({
            qrCodes: state.qrCodes.map(qrCode =>
              qrCode.id === qrCodeId
                ? {
                    ...qrCode,
                    scanCount: qrCode.scanCount + 1,
                    lastScannedAt: new Date().toISOString()
                  }
                : qrCode
            ),
            // Add new session to the list
            scannedSessions: [response.data, ...state.scannedSessions.slice(0, 49)]
          }));
        } catch (error: any) {
          const message = error.response?.data?.message || 'Failed to record scan';
          set({ error: message });
          toast.error(message);
          throw error;
        }
      },

      // Stats
      fetchStats: async () => {
        try {
          set({ statsLoading: true, error: null });
          const response = await api.get('/scanner/stats');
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
      name: 'scanner-store',
      partialize: (state) => ({
        // Only persist non-sensitive data
        stats: state.stats,
      }),
    }
  )
);