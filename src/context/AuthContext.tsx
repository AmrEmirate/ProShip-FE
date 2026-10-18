'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { proshipApi } from '@/lib/api';

interface Customer {
  id: string;
  customerId: string;
  fullName: string;
  phone: string;
  email?: string;
  walletBalance: number;
  addresses?: any[];
}

interface AuthContextType {
  customer: Customer | null;
  loading: boolean;
  login: (phone: string, fullName?: string) => Promise<boolean>;
  logout: () => void;
  refreshCustomer: () => Promise<void>;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType>({
  customer: null,
  loading: true,
  login: async () => false,
  logout: () => {},
  refreshCustomer: async () => {},
  isAuthModalOpen: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    // Check localStorage for saved customer session
    try {
      const saved = localStorage.getItem('proship_customer');
      if (saved) {
        const parsed = JSON.parse(saved);
        setCustomer(parsed);
        // Refresh latest data from backend
        proshipApi
          .getCustomer(parsed.customerId || parsed.phone)
          .then((res) => {
            if (res.customer) {
              setCustomer(res.customer);
              localStorage.setItem('proship_customer', JSON.stringify(res.customer));
            }
          })
          .catch(() => {});
      }
    } catch (e) {
      console.error('Error restoring Proship customer session:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (phone: string, fullName?: string): Promise<boolean> => {
    try {
      const res = await proshipApi.loginWa(phone, fullName);
      if (res.success && res.customer) {
        setCustomer(res.customer);
        localStorage.setItem('proship_customer', JSON.stringify(res.customer));
        setIsAuthModalOpen(false);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Gagal login Proship:', err);
      throw err;
    }
  };

  const logout = () => {
    setCustomer(null);
    localStorage.removeItem('proship_customer');
  };

  const refreshCustomer = async () => {
    if (!customer?.customerId && !customer?.phone) return;
    try {
      const res = await proshipApi.getCustomer(customer.customerId || customer.phone);
      if (res.customer) {
        setCustomer(res.customer);
        localStorage.setItem('proship_customer', JSON.stringify(res.customer));
      }
    } catch (err) {
      console.error('Error refreshing customer:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        loading,
        login,
        logout,
        refreshCustomer,
        isAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
