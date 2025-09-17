import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';
import { storage } from '@/lib/utils';
import { User, LoginForm, BusinessRegistrationForm, UserRegistrationForm } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (credentials: LoginForm) => Promise<void>;
  register: (data: BusinessRegistrationForm | UserRegistrationForm) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials: LoginForm) => {
        try {
          set({ isLoading: true, error: null });

          const response = await api.post('/auth/login', credentials);
          const { user, token } = response.data.data;

          // Store token in localStorage for API interceptor
          storage.set('token', token);
          storage.set('user', user);

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Login failed';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      register: async (data: BusinessRegistrationForm | UserRegistrationForm) => {
        try {
          set({ isLoading: true, error: null });

          // Determine role based on form data
          const role = 'businessName' in data ? 'business' : 'user';

          const registrationData = {
            name: 'businessName' in data ? data.businessName : data.name,
            email: data.email,
            password: data.password,
            phone: data.phone,
            role,
            ...(role === 'business' && {
              businessType: (data as BusinessRegistrationForm).businessType,
              address: (data as BusinessRegistrationForm).address,
            }),
          };

          const response = await api.post('/auth/register', registrationData);
          const { user, token } = response.data.data;

          // Store token in localStorage for API interceptor
          storage.set('token', token);
          storage.set('user', user);

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Registration failed';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      logout: () => {
        // Clear localStorage
        storage.remove('token');
        storage.remove('user');

        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });

        // Redirect to home page
        if (typeof window !== 'undefined') {
          window.location.href = '/';
        }
      },

      refreshProfile: async () => {
        try {
          const { user } = get();
          if (!user) return;

          set({ isLoading: true });

          const endpoint = user.role === 'business' ? '/business/profile' : '/user/profile';
          const response = await api.get(endpoint);

          const updatedUser = response.data.data.business || response.data.data.user || response.data.data;

          // Update localStorage
          storage.set('user', updatedUser);

          set({
            user: updatedUser,
            isLoading: false,
          });
        } catch (error: any) {
          console.error('Failed to refresh profile:', error);
          set({ isLoading: false });
        }
      },

      updateProfile: async (data: Partial<User>) => {
        try {
          const { user } = get();
          if (!user) throw new Error('No user found');

          set({ isLoading: true, error: null });

          const endpoint = user.role === 'business' ? '/business/profile' : '/user/profile';
          const response = await api.put(endpoint, data);

          const updatedUser = response.data.data.business || response.data.data.user || response.data.data;

          // Update localStorage
          storage.set('user', updatedUser);

          set({
            user: updatedUser,
            isLoading: false,
          });
        } catch (error: any) {
          const message = error.response?.data?.message || 'Profile update failed';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      clearError: () => set({ error: null }),

      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // Verify stored data integrity
        if (state?.token && state?.user) {
          // Set token in localStorage for API interceptor
          storage.set('token', state.token);
          storage.set('user', state.user);
        } else {
          // Clear invalid state
          storage.remove('token');
          storage.remove('user');
        }
      },
    }
  )
);

// Selector hooks for better performance
export const useAuth = () => useAuthStore((state) => ({
  user: state.user,
  token: state.token,
  isAuthenticated: state.isAuthenticated,
  isLoading: state.isLoading,
  error: state.error,
}));

export const useAuthActions = () => useAuthStore((state) => ({
  login: state.login,
  register: state.register,
  logout: state.logout,
  refreshProfile: state.refreshProfile,
  updateProfile: state.updateProfile,
  clearError: state.clearError,
  setLoading: state.setLoading,
}));