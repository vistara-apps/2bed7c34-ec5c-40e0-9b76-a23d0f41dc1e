import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  User, 
  WalletConnection, 
  AggregatedOrderBook, 
  TradingHistory, 
  Notification,
  FrameState,
  TradeExecution 
} from '@/types';

// Main app store
interface AppStore {
  // User state
  user: User | null;
  setUser: (user: User | null) => void;
  
  // Wallet state
  wallet: WalletConnection | null;
  setWallet: (wallet: WalletConnection | null) => void;
  
  // Frame state
  frameState: FrameState;
  setFrameState: (state: Partial<FrameState>) => void;
  
  // UI state
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // Error state
  error: string | null;
  setError: (error: string | null) => void;
  
  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      wallet: null,
      frameState: {
        isConnected: false,
        currentView: 'onboarding',
        selectedAsset: undefined,
        notifications: [],
      },
      isLoading: false,
      error: null,
      notifications: [],

      // Actions
      setUser: (user) => set({ user }),
      
      setWallet: (wallet) => set({ 
        wallet,
        frameState: { 
          ...get().frameState, 
          isConnected: !!wallet?.isConnected 
        }
      }),
      
      setFrameState: (state) => set({ 
        frameState: { ...get().frameState, ...state } 
      }),
      
      setIsLoading: (isLoading) => set({ isLoading }),
      
      setError: (error) => set({ error }),
      
      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: Math.random().toString(36).substring(2),
          timestamp: new Date(),
          read: false,
        };
        set({ 
          notifications: [newNotification, ...get().notifications].slice(0, 50) // Keep last 50
        });
      },
      
      markNotificationRead: (id) => set({
        notifications: get().notifications.map(n => 
          n.id === id ? { ...n, read: true } : n
        )
      }),
      
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'liquidity-weaver-app',
      partialize: (state) => ({
        user: state.user,
        wallet: state.wallet,
        frameState: state.frameState,
        notifications: state.notifications,
      }),
    }
  )
);

// Trading store
interface TradingStore {
  // Order book data
  orderBooks: AggregatedOrderBook[];
  setOrderBooks: (orderBooks: AggregatedOrderBook[]) => void;
  
  // Trading history
  tradingHistory: TradingHistory[];
  setTradingHistory: (history: TradingHistory[]) => void;
  addTrade: (trade: TradingHistory) => void;
  
  // Active trades
  activeTrades: TradeExecution[];
  setActiveTrades: (trades: TradeExecution[]) => void;
  addActiveTrade: (trade: TradeExecution) => void;
  updateActiveTrade: (id: string, updates: Partial<TradeExecution>) => void;
  removeActiveTrade: (id: string) => void;
  
  // Selected asset
  selectedAsset: string;
  setSelectedAsset: (asset: string) => void;
  
  // Market data cache
  marketDataCache: Record<string, {
    data: any;
    timestamp: number;
    ttl: number;
  }>;
  setCacheData: (key: string, data: any, ttl?: number) => void;
  getCacheData: (key: string) => any | null;
  clearExpiredCache: () => void;
}

export const useTradingStore = create<TradingStore>()(
  persist(
    (set, get) => ({
      // Initial state
      orderBooks: [],
      tradingHistory: [],
      activeTrades: [],
      selectedAsset: 'ETH',
      marketDataCache: {},

      // Actions
      setOrderBooks: (orderBooks) => set({ orderBooks }),
      
      setTradingHistory: (tradingHistory) => set({ tradingHistory }),
      
      addTrade: (trade) => set({
        tradingHistory: [trade, ...get().tradingHistory].slice(0, 100) // Keep last 100
      }),
      
      setActiveTrades: (activeTrades) => set({ activeTrades }),
      
      addActiveTrade: (trade) => set({
        activeTrades: [...get().activeTrades, trade]
      }),
      
      updateActiveTrade: (id, updates) => set({
        activeTrades: get().activeTrades.map(trade =>
          trade.id === id ? { ...trade, ...updates } : trade
        )
      }),
      
      removeActiveTrade: (id) => set({
        activeTrades: get().activeTrades.filter(trade => trade.id !== id)
      }),
      
      setSelectedAsset: (selectedAsset) => set({ selectedAsset }),
      
      setCacheData: (key, data, ttl = 30000) => {
        const cache = get().marketDataCache;
        cache[key] = {
          data,
          timestamp: Date.now(),
          ttl,
        };
        set({ marketDataCache: { ...cache } });
      },
      
      getCacheData: (key) => {
        const cache = get().marketDataCache;
        const entry = cache[key];
        
        if (!entry) return null;
        
        const now = Date.now();
        if (now - entry.timestamp > entry.ttl) {
          // Remove expired entry
          delete cache[key];
          set({ marketDataCache: { ...cache } });
          return null;
        }
        
        return entry.data;
      },
      
      clearExpiredCache: () => {
        const cache = get().marketDataCache;
        const now = Date.now();
        const cleanCache: typeof cache = {};
        
        Object.entries(cache).forEach(([key, entry]) => {
          if (now - entry.timestamp <= entry.ttl) {
            cleanCache[key] = entry;
          }
        });
        
        set({ marketDataCache: cleanCache });
      },
    }),
    {
      name: 'liquidity-weaver-trading',
      partialize: (state) => ({
        tradingHistory: state.tradingHistory,
        selectedAsset: state.selectedAsset,
        // Don't persist cache and active trades
      }),
    }
  )
);

// UI store for component states
interface UIStore {
  // Modal states
  isWalletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  
  isTradeModalOpen: boolean;
  setTradeModalOpen: (open: boolean) => void;
  
  isSettingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  
  // Sidebar state
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  
  // Theme
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  
  // View preferences
  liquidityViewMode: 'table' | 'chart';
  setLiquidityViewMode: (mode: 'table' | 'chart') => void;
  
  // Refresh states
  isRefreshing: Record<string, boolean>;
  setRefreshing: (key: string, refreshing: boolean) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      // Initial state
      isWalletModalOpen: false,
      isTradeModalOpen: false,
      isSettingsModalOpen: false,
      isSidebarOpen: false,
      theme: 'light',
      liquidityViewMode: 'table',
      isRefreshing: {},

      // Actions
      setWalletModalOpen: (isWalletModalOpen) => set({ isWalletModalOpen }),
      setTradeModalOpen: (isTradeModalOpen) => set({ isTradeModalOpen }),
      setSettingsModalOpen: (isSettingsModalOpen) => set({ isSettingsModalOpen }),
      setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
      setTheme: (theme) => set({ theme }),
      setLiquidityViewMode: (liquidityViewMode) => set({ liquidityViewMode }),
      
      setRefreshing: (key, refreshing) => set({
        isRefreshing: { ...get().isRefreshing, [key]: refreshing }
      }),
    }),
    {
      name: 'liquidity-weaver-ui',
      partialize: (state) => ({
        theme: state.theme,
        liquidityViewMode: state.liquidityViewMode,
        // Don't persist modal states
      }),
    }
  )
);

// Selectors for computed values
export const useComputedValues = () => {
  const { user } = useAppStore();
  const { tradingHistory, activeTrades } = useTradingStore();
  
  return {
    // User subscription features
    subscriptionFeatures: user ? {
      maxVolume: user.subscriptionTier === 'free' ? 1000 :
                 user.subscriptionTier === 'starter' ? 10000 :
                 user.subscriptionTier === 'pro' ? 100000 : Infinity,
      aggregatedSources: user.subscriptionTier === 'free' ? 2 :
                        user.subscriptionTier === 'starter' ? 5 :
                        user.subscriptionTier === 'pro' ? 10 : Infinity,
      advancedOrderTypes: user.subscriptionTier !== 'free',
      aiFeatures: user.subscriptionTier === 'pro' || user.subscriptionTier === 'vip',
      prioritySupport: user.subscriptionTier === 'pro' || user.subscriptionTier === 'vip',
    } : null,
    
    // Trading statistics
    totalTrades: tradingHistory.length,
    activeTradingCount: activeTrades.length,
    
    // Recent activity
    recentTrades: tradingHistory.slice(0, 10),
    
    // Portfolio value (would need price data)
    portfolioValue: 0, // Placeholder
  };
};
