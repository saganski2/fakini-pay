import { create } from 'zustand';
import type { 
  WebhookTransactionEvent, 
  WebhookSettlementEvent, 
  WebhookMerchantEvent 
} from '@/types';

type WebhookEvent = 
  | { type: 'transaction'; data: WebhookTransactionEvent; timestamp: string; id: string }
  | { type: 'settlement'; data: WebhookSettlementEvent; timestamp: string; id: string }
  | { type: 'merchant'; data: WebhookMerchantEvent; timestamp: string; id: string };

interface WebhookState {
  events: WebhookEvent[];
  isConnected: boolean;
  lastEventTime: string | null;
  filter: 'all' | 'transaction' | 'settlement' | 'merchant';
  
  // Actions
  addEvent: (event: WebhookEvent) => void;
  clearEvents: () => void;
  setConnected: (connected: boolean) => void;
  setFilter: (filter: WebhookState['filter']) => void;
  getFilteredEvents: () => WebhookEvent[];
}

export const useWebhookStore = create<WebhookState>((set, get) => ({
  events: [],
  isConnected: false,
  lastEventTime: null,
  filter: 'all',

  addEvent: (event) =>
    set((state) => ({
      events: [event, ...state.events].slice(0, 100), // Keep last 100 events
      lastEventTime: event.timestamp,
    })),

  clearEvents: () => set({ events: [], lastEventTime: null }),

  setConnected: (isConnected) => set({ isConnected }),

  setFilter: (filter) => set({ filter }),

  getFilteredEvents: () => {
    const { events, filter } = get();
    if (filter === 'all') return events;
    return events.filter((e) => e.type === filter);
  },
}));
