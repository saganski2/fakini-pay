import { create } from 'zustand';
import type { 
  Transaction, 
  Settlement, 
  DashboardMetrics,
  DateRangeFilter,
} from '@/types';

interface DashboardState {
  // Data
  transactions: Transaction[];
  settlements: Settlement[];
  metrics: DashboardMetrics | null;
  
  // Filters
  dateRange: DateRangeFilter;
  selectedCnpj: string;
  
  // Loading states
  isLoadingTransactions: boolean;
  isLoadingSettlements: boolean;
  
  // Error states
  transactionsError: string | null;
  settlementsError: string | null;
  
  // Actions
  setTransactions: (transactions: Transaction[]) => void;
  setSettlements: (settlements: Settlement[]) => void;
  setMetrics: (metrics: DashboardMetrics) => void;
  setDateRange: (dateRange: DateRangeFilter) => void;
  setSelectedCnpj: (cnpj: string) => void;
  setTransactionsLoading: (loading: boolean) => void;
  setSettlementsLoading: (loading: boolean) => void;
  setTransactionsError: (error: string | null) => void;
  setSettlementsError: (error: string | null) => void;
  clearData: () => void;
}

// Get default date range (last 7 days)
function getDefaultDateRange(): DateRangeFilter {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
}

export const useDashboardStore = create<DashboardState>((set) => ({
  // Initial state
  transactions: [],
  settlements: [],
  metrics: null,
  dateRange: getDefaultDateRange(),
  selectedCnpj: '',
  isLoadingTransactions: false,
  isLoadingSettlements: false,
  transactionsError: null,
  settlementsError: null,

  // Actions
  setTransactions: (transactions) => set({ transactions }),
  setSettlements: (settlements) => set({ settlements }),
  setMetrics: (metrics) => set({ metrics }),
  setDateRange: (dateRange) => set({ dateRange }),
  setSelectedCnpj: (selectedCnpj) => set({ selectedCnpj }),
  setTransactionsLoading: (isLoadingTransactions) => set({ isLoadingTransactions }),
  setSettlementsLoading: (isLoadingSettlements) => set({ isLoadingSettlements }),
  setTransactionsError: (transactionsError) => set({ transactionsError }),
  setSettlementsError: (settlementsError) => set({ settlementsError }),
  
  clearData: () => set({
    transactions: [],
    settlements: [],
    metrics: null,
    transactionsError: null,
    settlementsError: null,
  }),
}));
