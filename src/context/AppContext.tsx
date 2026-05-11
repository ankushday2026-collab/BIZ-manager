import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateInvoiceNumber } from '../lib/utils';

export interface Entry {
  id: string;
  invoiceNumber: string;
  date: string;
  username: string;
  whatsappNumber?: string;
  productName: string;
  quantity: number;
  price: number;
  discountPercentage?: number;
  discountAmount?: number;
  gstPercentage: number;
  totalAmount: number;
  gstAmount: number;
  finalTotal: number;
  paidAmount: number;
  pendingAmount: number;
  warrantyType?: 'Warranty' | 'Guarantee' | 'None';
  warranty?: string;
}

export interface PaymentRecord {
  id: string;
  username: string;
  amount: number;
  date: string;
}

export interface AppSettings {
  shopName: string;
  shopAddress: string;
}

interface AppState {
  entries: Entry[];
  payments: PaymentRecord[];
  settings: AppSettings;
  addEntry: (entry: Omit<Entry, 'id' | 'invoiceNumber' | 'totalAmount' | 'gstAmount' | 'finalTotal' | 'pendingAmount' | 'discountAmount'>) => void;
  updateEntry: (id: string, entry: Omit<Entry, 'id' | 'invoiceNumber' | 'totalAmount' | 'gstAmount' | 'finalTotal' | 'pendingAmount' | 'discountAmount'>) => void;
  deleteEntry: (id: string) => void;
  addPayment: (username: string, amount: number, date?: string) => void;
  updateSettings: (settings: AppSettings) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useLocalStorage<Entry[]>('app_entries', []);
  const [payments, setPayments] = useLocalStorage<PaymentRecord[]>('app_payments', []);
  const [settings, setSettings] = useLocalStorage<AppSettings>('app_settings', {
    shopName: 'VISHWAKARMA LED',
    shopAddress: '',
  });

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
  };

  const addEntry = (data: Omit<Entry, 'id' | 'invoiceNumber' | 'totalAmount' | 'gstAmount' | 'finalTotal' | 'pendingAmount' | 'discountAmount'>) => {
    const subtotal = data.quantity * data.price;
    const discountAmount = (subtotal * (data.discountPercentage || 0)) / 100;
    const totalAmount = subtotal - discountAmount;
    const gstAmount = (totalAmount * data.gstPercentage) / 100;
    const finalTotal = totalAmount + gstAmount;
    const pendingAmount = Math.max(0, finalTotal - (data.paidAmount || 0));

    const newEntry: Entry = {
      ...data,
      paidAmount: data.paidAmount || 0,
      discountPercentage: data.discountPercentage || 0,
      discountAmount,
      id: crypto.randomUUID(),
      invoiceNumber: generateInvoiceNumber(),
      totalAmount,
      gstAmount,
      finalTotal,
      pendingAmount,
    };

    setEntries((prev) => [newEntry, ...prev]);
  };

  const updateEntry = (id: string, data: Omit<Entry, 'id' | 'invoiceNumber' | 'totalAmount' | 'gstAmount' | 'finalTotal' | 'pendingAmount' | 'discountAmount'>) => {
    setEntries((prev) =>
      prev.map((entry) => {
        if (entry.id === id) {
          const subtotal = data.quantity * data.price;
          const discountAmount = (subtotal * (data.discountPercentage || 0)) / 100;
          const totalAmount = subtotal - discountAmount;
          const gstAmount = (totalAmount * data.gstPercentage) / 100;
          const finalTotal = totalAmount + gstAmount;
          const pendingAmount = Math.max(0, finalTotal - (data.paidAmount || 0));
          
          return {
            ...entry,
            ...data,
            paidAmount: data.paidAmount || 0,
            discountPercentage: data.discountPercentage || 0,
            discountAmount,
            totalAmount,
            gstAmount,
            finalTotal,
            pendingAmount,
          };
        }
        return entry;
      })
    );
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const addPayment = (username: string, amount: number, date?: string) => {
    const newPayment: PaymentRecord = {
      id: crypto.randomUUID(),
      username,
      amount,
      date: date || new Date().toISOString(),
    };
    setPayments((prev) => [newPayment, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        entries,
        payments,
        settings,
        addEntry,
        updateEntry,
        deleteEntry,
        addPayment,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
