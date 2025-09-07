// Core Data Models based on specifications

export interface User {
  userId: string;
  farcasterId?: string;
  walletAddress: string;
  subscriptionTier: 'free' | 'starter' | 'pro' | 'vip';
  createdAt: Date;
}

export interface TradingHistory {
  tradeId: string;
  userId: string;
  asset: string;
  amount: string;
  entryPrice: string;
  exitPrice?: string;
  venue: string;
  timestamp: Date;
  executionType: 'market' | 'limit' | 'stop';
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
}

export interface AggregatedOrderBook {
  venue: string;
  asset: string;
  buyOrders: OrderBookEntry[];
  sellOrders: OrderBookEntry[];
  lastUpdate: Date;
}

export interface OrderBookEntry {
  price: string;
  amount: string;
  total: string;
  venue: string;
}

// Liquidity and Trading Types
export interface LiquidityProvider {
  id: string;
  name: string;
  type: 'dex' | 'cex' | 'pool';
  baseUrl: string;
  supportedAssets: string[];
  fees: {
    maker: number;
    taker: number;
  };
  isActive: boolean;
}

export interface TradeExecution {
  id: string;
  userId: string;
  asset: string;
  amount: string;
  side: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  limitPrice?: string;
  slippageTolerance: number;
  venues: VenueExecution[];
  totalPrice: string;
  estimatedSlippage: number;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
}

export interface VenueExecution {
  venue: string;
  amount: string;
  price: string;
  fees: string;
  estimatedGas: string;
}

// API Response Types
export interface ReservoirOrderResponse {
  orders: {
    id: string;
    side: 'ask' | 'bid';
    source: {
      domain: string;
      name: string;
    };
    price: {
      amount: {
        raw: string;
        decimal: number;
        usd: number;
      };
    };
    quantityRemaining: number;
    contract: string;
    tokenId: string;
  }[];
}

export interface AlchemyTokenBalance {
  contractAddress: string;
  tokenBalance: string;
  error?: string;
}

export interface AlchemyBalanceResponse {
  address: string;
  tokenBalances: AlchemyTokenBalance[];
}

// Wallet and Connection Types
export interface WalletConnection {
  address: string;
  chainId: number;
  isConnected: boolean;
  connector?: string;
}

export interface SubscriptionTier {
  name: 'free' | 'starter' | 'pro' | 'vip';
  price: number;
  features: {
    maxVolume: number;
    aggregatedSources: number;
    advancedOrderTypes: boolean;
    aiFeatures: boolean;
    prioritySupport: boolean;
  };
}

// UI Component Types
export interface LiquidityTableProps {
  data: AggregatedOrderBook[];
  variant?: 'default' | 'compact';
  onRowClick?: (entry: OrderBookEntry) => void;
}

export interface OrderExecutionFormProps {
  asset: string;
  onSubmit: (order: Partial<TradeExecution>) => void;
  isLoading?: boolean;
}

export interface FrameHeaderProps {
  title: string;
  subtitle?: string;
  variant?: 'default';
}

// Smart Order Routing Types
export interface SORResult {
  venues: VenueExecution[];
  totalPrice: string;
  estimatedSlippage: number;
  estimatedGas: string;
  route: string[];
  confidence: number;
}

export interface MarketData {
  asset: string;
  price: number;
  volume24h: number;
  change24h: number;
  liquidity: number;
  lastUpdate: Date;
}

// Notification Types
export interface NotificationConfig {
  type: 'trade_execution' | 'liquidity_change' | 'price_alert';
  enabled: boolean;
  conditions?: {
    priceChange?: number;
    liquidityChange?: number;
    assets?: string[];
  };
}

export interface Notification {
  id: string;
  type: NotificationConfig['type'];
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

// Error Types
export interface APIError {
  code: string;
  message: string;
  details?: any;
}

export interface ValidationError {
  field: string;
  message: string;
}

// Frame Action Types for Base Mini App
export interface FrameAction {
  type: 'connect_wallet' | 'view_liquidity' | 'initiate_trade' | 'save_frame';
  payload?: any;
}

export interface FrameState {
  isConnected: boolean;
  currentView: 'onboarding' | 'liquidity' | 'trading' | 'history';
  selectedAsset?: string;
  notifications: Notification[];
}
