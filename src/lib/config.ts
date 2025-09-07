// Application configuration
export const config = {
  app: {
    name: 'Liquidity Weaver',
    tagline: 'Aggregate diverse crypto liquidity and execute trades intelligently',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
  
  // API Configuration
  apis: {
    reservoir: {
      baseUrl: 'https://api.reservoir.tools',
      apiKey: process.env.NEXT_PUBLIC_RESERVOIR_API_KEY,
      endpoints: {
        orders: '/orders/v3',
        collections: '/collections/v5',
        tokens: '/tokens/v5',
      },
    },
    alchemy: {
      baseUrl: 'https://base-mainnet.g.alchemy.com',
      apiKey: process.env.NEXT_PUBLIC_ALCHEMY_API_KEY,
      endpoints: {
        getAssetTransfers: '/v2/{apiKey}/getAssetTransfers',
        getTokenBalances: '/v2/{apiKey}/alchemy_getTokenBalances',
        getTokenMetadata: '/v2/{apiKey}/alchemy_getTokenMetadata',
      },
    },
    openai: {
      baseUrl: 'https://api.openai.com',
      apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
      endpoints: {
        chatCompletions: '/v1/chat/completions',
      },
    },
    baseRpc: {
      url: process.env.NEXT_PUBLIC_BASE_RPC_URL || 'https://mainnet.base.org',
      chainId: parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || '8453'),
    },
  },
  
  // Wallet Configuration
  wallet: {
    walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID,
    supportedChains: [8453], // Base mainnet
    defaultChain: 8453,
  },
  
  // Subscription Tiers
  subscriptionTiers: {
    free: {
      name: 'free' as const,
      price: 0,
      features: {
        maxVolume: 1000, // $1k
        aggregatedSources: 2,
        advancedOrderTypes: false,
        aiFeatures: false,
        prioritySupport: false,
      },
    },
    starter: {
      name: 'starter' as const,
      price: 29,
      features: {
        maxVolume: 10000, // $10k
        aggregatedSources: 5,
        advancedOrderTypes: true,
        aiFeatures: false,
        prioritySupport: false,
      },
    },
    pro: {
      name: 'pro' as const,
      price: 79,
      features: {
        maxVolume: 100000, // $100k
        aggregatedSources: 10,
        advancedOrderTypes: true,
        aiFeatures: true,
        prioritySupport: true,
      },
    },
    vip: {
      name: 'vip' as const,
      price: 0, // Custom pricing
      features: {
        maxVolume: Infinity,
        aggregatedSources: Infinity,
        advancedOrderTypes: true,
        aiFeatures: true,
        prioritySupport: true,
      },
    },
  },
  
  // Trading Configuration
  trading: {
    defaultSlippageTolerance: 0.5, // 0.5%
    maxSlippageTolerance: 10, // 10%
    minTradeAmount: 0.001, // Minimum trade amount in ETH
    maxTradeAmount: 1000, // Maximum trade amount in ETH for free tier
    supportedAssets: [
      {
        symbol: 'ETH',
        name: 'Ethereum',
        address: '0x0000000000000000000000000000000000000000',
        decimals: 18,
        icon: '/icons/eth.svg',
      },
      {
        symbol: 'USDC',
        name: 'USD Coin',
        address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
        decimals: 6,
        icon: '/icons/usdc.svg',
      },
      {
        symbol: 'WETH',
        name: 'Wrapped Ethereum',
        address: '0x4200000000000000000000000000000000000006',
        decimals: 18,
        icon: '/icons/weth.svg',
      },
    ],
  },
  
  // Liquidity Providers
  liquidityProviders: [
    {
      id: 'uniswap-v3',
      name: 'Uniswap V3',
      type: 'dex' as const,
      baseUrl: 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3',
      supportedAssets: ['ETH', 'USDC', 'WETH'],
      fees: { maker: 0.05, taker: 0.3 },
      isActive: true,
    },
    {
      id: 'aerodrome',
      name: 'Aerodrome',
      type: 'dex' as const,
      baseUrl: 'https://api.aerodrome.finance',
      supportedAssets: ['ETH', 'USDC'],
      fees: { maker: 0.05, taker: 0.25 },
      isActive: true,
    },
    {
      id: 'baseswap',
      name: 'BaseSwap',
      type: 'dex' as const,
      baseUrl: 'https://api.baseswap.fi',
      supportedAssets: ['ETH', 'USDC'],
      fees: { maker: 0.05, taker: 0.25 },
      isActive: true,
    },
  ],
  
  // UI Configuration
  ui: {
    theme: {
      colors: {
        primary: 'hsl(240 70% 50%)',
        accent: 'hsl(170 70% 45%)',
        background: 'hsl(230 15% 95%)',
        surface: 'hsl(0 0% 100%)',
        textPrimary: 'hsl(220 7% 24%)',
        textSecondary: 'hsl(220 7% 44%)',
      },
      spacing: {
        sm: '8px',
        md: '16px',
        lg: '24px',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
    },
    animations: {
      duration: {
        fast: 150,
        base: 250,
      },
      easing: 'ease-out',
    },
  },
  
  // Notification Configuration
  notifications: {
    defaultTypes: [
      {
        type: 'trade_execution' as const,
        enabled: true,
      },
      {
        type: 'liquidity_change' as const,
        enabled: true,
        conditions: {
          liquidityChange: 20, // 20% change threshold
        },
      },
      {
        type: 'price_alert' as const,
        enabled: false,
        conditions: {
          priceChange: 5, // 5% change threshold
        },
      },
    ],
  },
  
  // Rate Limiting
  rateLimits: {
    reservoir: {
      requestsPerMinute: 100,
    },
    alchemy: {
      requestsPerMinute: 300,
    },
    openai: {
      requestsPerMinute: 20,
    },
  },
  
  // Cache Configuration
  cache: {
    orderBookTTL: 5000, // 5 seconds
    marketDataTTL: 30000, // 30 seconds
    userDataTTL: 300000, // 5 minutes
  },
} as const;

// Environment validation
export function validateEnvironment() {
  const requiredEnvVars = [
    'NEXT_PUBLIC_RESERVOIR_API_KEY',
    'NEXT_PUBLIC_ALCHEMY_API_KEY',
    'NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID',
  ];
  
  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missing.length > 0) {
    console.warn(`Missing environment variables: ${missing.join(', ')}`);
    console.warn('Some features may not work correctly.');
  }
  
  return missing.length === 0;
}

// Get subscription tier features
export function getSubscriptionFeatures(tier: keyof typeof config.subscriptionTiers) {
  return config.subscriptionTiers[tier];
}

// Check if feature is available for tier
export function isFeatureAvailable(
  tier: keyof typeof config.subscriptionTiers,
  feature: keyof typeof config.subscriptionTiers.free.features
): boolean {
  const tierConfig = config.subscriptionTiers[tier];
  return tierConfig.features[feature] as boolean;
}
