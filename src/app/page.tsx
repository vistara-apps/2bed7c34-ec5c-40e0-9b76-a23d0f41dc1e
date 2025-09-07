'use client';

import React from 'react';
import { useAppStore, useTradingStore, useUIStore } from '@/store';
import { config } from '@/lib/config';
import FrameHeader from '@/components/layout/FrameHeader';
import LiquidityTable from '@/components/liquidity/LiquidityTable';
import OrderExecutionForm from '@/components/trading/OrderExecutionForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  Wallet, 
  BarChart3, 
  Zap, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { reservoirService } from '@/lib/services/reservoir';
import { alchemyService } from '@/lib/services/alchemy';

export default function HomePage() {
  const { user, wallet, frameState, setFrameState, addNotification } = useAppStore();
  const { orderBooks, setOrderBooks, selectedAsset, setSelectedAsset } = useTradingStore();
  const { isRefreshing, setRefreshing } = useUIStore();
  
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Initialize app and load data
  React.useEffect(() => {
    initializeApp();
  }, []);

  // Auto-refresh data every 30 seconds
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (wallet?.isConnected) {
        refreshLiquidityData();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [wallet?.isConnected]);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check if this is first visit
      if (!frameState.isConnected) {
        setFrameState({ currentView: 'onboarding' });
        return;
      }

      // Load initial liquidity data
      await refreshLiquidityData();
      
      // Set initial view
      setFrameState({ currentView: 'liquidity' });
      
    } catch (error) {
      console.error('Error initializing app:', error);
      setError('Failed to initialize application');
      addNotification({
        type: 'error',
        title: 'Initialization Error',
        message: 'Failed to load application data',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshLiquidityData = async () => {
    try {
      setRefreshing('liquidity', true);
      
      // Get supported assets
      const assets = config.trading.supportedAssets.map(asset => asset.address);
      
      // Fetch liquidity data
      const liquidityData = await reservoirService.getLiquidityData(assets);
      setOrderBooks(liquidityData);
      
      addNotification({
        type: 'success',
        title: 'Data Updated',
        message: 'Liquidity data refreshed successfully',
      });
      
    } catch (error) {
      console.error('Error refreshing liquidity data:', error);
      addNotification({
        type: 'error',
        title: 'Refresh Failed',
        message: 'Failed to update liquidity data',
      });
    } finally {
      setRefreshing('liquidity', false);
    }
  };

  const handleWalletConnect = async () => {
    try {
      // This would integrate with WalletConnect
      // For now, simulate connection
      const mockWallet = {
        address: '0x1234567890123456789012345678901234567890',
        isConnected: true,
        chainId: config.wallet.defaultChain,
        balance: '1.5',
      };
      
      // Update app state
      setFrameState({ 
        isConnected: true, 
        currentView: 'liquidity' 
      });
      
      addNotification({
        type: 'success',
        title: 'Wallet Connected',
        message: 'Successfully connected to your wallet',
      });
      
      // Load user data and liquidity
      await refreshLiquidityData();
      
    } catch (error) {
      console.error('Error connecting wallet:', error);
      addNotification({
        type: 'error',
        title: 'Connection Failed',
        message: 'Failed to connect wallet',
      });
    }
  };

  const handleTradeSubmit = async (tradeData: any) => {
    try {
      addNotification({
        type: 'info',
        title: 'Trade Submitted',
        message: `${tradeData.side} order for ${tradeData.amount} ${tradeData.asset} submitted`,
      });
      
      // This would integrate with actual trading execution
      console.log('Trade submitted:', tradeData);
      
    } catch (error) {
      console.error('Error submitting trade:', error);
      addNotification({
        type: 'error',
        title: 'Trade Failed',
        message: 'Failed to submit trade order',
      });
    }
  };

  const handleAssetSelect = (asset: string) => {
    setSelectedAsset(asset);
    setFrameState({ selectedAsset: asset });
  };

  // Render onboarding view
  if (frameState.currentView === 'onboarding' || !frameState.isConnected) {
    return (
      <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-display text-white mb-2">
              {config.app.name}
            </CardTitle>
            <p className="text-white/80">
              {config.app.tagline}
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <BarChart3 className="h-6 w-6 text-white" />
                <div>
                  <h3 className="font-medium text-white">Aggregated Liquidity</h3>
                  <p className="text-sm text-white/70">View unified order books</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <Zap className="h-6 w-6 text-white" />
                <div>
                  <h3 className="font-medium text-white">Smart Routing</h3>
                  <p className="text-sm text-white/70">Optimal trade execution</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <TrendingUp className="h-6 w-6 text-white" />
                <div>
                  <h3 className="font-medium text-white">AI-Powered Discovery</h3>
                  <p className="text-sm text-white/70">Find best liquidity providers</p>
                </div>
              </div>
            </div>
            
            <Button
              onClick={handleWalletConnect}
              className="w-full bg-white text-primary hover:bg-white/90"
              size="lg"
            >
              <Wallet className="h-5 w-5 mr-2" />
              Connect Wallet
            </Button>
            
            <p className="text-xs text-white/60 text-center">
              By connecting, you agree to our Terms of Service and Privacy Policy
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <FrameHeader 
          title={config.app.name}
          subtitle="Loading..."
        />
        <div className="container-frame py-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="h-32 bg-gray-200 rounded" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <FrameHeader 
          title={config.app.name}
          subtitle="Error"
        />
        <div className="container-frame py-8">
          <Card>
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center space-y-4">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
                <h3 className="text-lg font-medium">Something went wrong</h3>
                <p className="text-text-secondary">{error}</p>
                <Button onClick={initializeApp}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Main application view
  return (
    <div className="min-h-screen bg-background">
      <FrameHeader 
        title={config.app.name}
        subtitle={`Trading ${selectedAsset}`}
      />
      
      <div className="container-frame py-6 space-y-6">
        {/* Asset Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Select Asset</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={refreshLiquidityData}
                disabled={isRefreshing.liquidity}
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing.liquidity ? 'animate-spin' : ''}`} />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {config.trading.supportedAssets.map((asset) => (
                <Button
                  key={asset.symbol}
                  variant={selectedAsset === asset.symbol ? 'default' : 'outline'}
                  onClick={() => handleAssetSelect(asset.symbol)}
                  className="flex flex-col items-center p-4 h-auto"
                >
                  <span className="font-medium">{asset.symbol}</span>
                  <span className="text-xs text-text-secondary">{asset.name}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trading Form */}
        <OrderExecutionForm
          asset={selectedAsset}
          onSubmit={handleTradeSubmit}
        />

        {/* Liquidity Table */}
        <LiquidityTable
          data={orderBooks}
          onRowClick={(entry) => {
            console.log('Order clicked:', entry);
          }}
        />

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center space-x-3 p-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <p className="font-medium">Connected</p>
                <p className="text-sm text-text-secondary">Wallet & APIs</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center space-x-3 p-4">
              <BarChart3 className="h-8 w-8 text-blue-500" />
              <div>
                <p className="font-medium">{orderBooks.length} Venues</p>
                <p className="text-sm text-text-secondary">Aggregated</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center space-x-3 p-4">
              <Clock className="h-8 w-8 text-orange-500" />
              <div>
                <p className="font-medium">Live Data</p>
                <p className="text-sm text-text-secondary">Real-time</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
