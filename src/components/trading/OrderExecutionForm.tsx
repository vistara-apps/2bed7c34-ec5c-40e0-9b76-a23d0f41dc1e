import React from 'react';
import { OrderExecutionFormProps, TradeExecution } from '@/types';
import { cn, validateTradeParams, formatCurrency } from '@/lib/utils';
import { config } from '@/lib/config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Zap, Settings, AlertTriangle } from 'lucide-react';
import { useAppStore, useTradingStore } from '@/store';
import { smartOrderRoutingService } from '@/lib/services/smartOrderRouting';

export const OrderExecutionForm: React.FC<OrderExecutionFormProps> = ({
  asset,
  onSubmit,
  isLoading = false,
}) => {
  const { wallet, user } = useAppStore();
  const { selectedAsset } = useTradingStore();
  
  const [formData, setFormData] = React.useState({
    amount: '',
    side: 'buy' as 'buy' | 'sell',
    orderType: 'market' as 'market' | 'limit',
    limitPrice: '',
    slippageTolerance: config.trading.defaultSlippageTolerance,
  });
  
  const [routeData, setRouteData] = React.useState<any>(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  // Calculate route when form data changes
  React.useEffect(() => {
    const calculateRoute = async () => {
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        setRouteData(null);
        return;
      }

      setIsCalculatingRoute(true);
      try {
        const route = await smartOrderRoutingService.findOptimalRoute(
          asset || selectedAsset,
          formData.amount,
          formData.side,
          formData.slippageTolerance
        );
        setRouteData(route);
      } catch (error) {
        console.error('Error calculating route:', error);
        setRouteData(null);
      } finally {
        setIsCalculatingRoute(false);
      }
    };

    const debounceTimer = setTimeout(calculateRoute, 500);
    return () => clearTimeout(debounceTimer);
  }, [formData.amount, formData.side, formData.slippageTolerance, asset, selectedAsset]);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateTradeParams({
      asset: asset || selectedAsset,
      amount: formData.amount,
      side: formData.side,
      orderType: formData.orderType,
      limitPrice: formData.limitPrice,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Check wallet connection
    if (!wallet?.isConnected) {
      setErrors(['Please connect your wallet to continue']);
      return;
    }

    // Check subscription limits
    if (user && parseFloat(formData.amount) > getMaxTradeAmount()) {
      setErrors([`Trade amount exceeds your subscription limit of ${formatCurrency(getMaxTradeAmount())}`]);
      return;
    }

    // Create trade execution object
    const tradeExecution: Partial<TradeExecution> = {
      userId: user?.userId || '',
      asset: asset || selectedAsset,
      amount: formData.amount,
      side: formData.side,
      orderType: formData.orderType,
      limitPrice: formData.limitPrice || undefined,
      slippageTolerance: formData.slippageTolerance,
      venues: routeData?.venues || [],
      totalPrice: routeData?.totalPrice || '0',
      estimatedSlippage: routeData?.estimatedSlippage || 0,
      status: 'pending',
      createdAt: new Date(),
    };

    onSubmit(tradeExecution);
  };

  const getMaxTradeAmount = () => {
    if (!user) return config.trading.maxTradeAmount;
    
    switch (user.subscriptionTier) {
      case 'free': return 1000;
      case 'starter': return 10000;
      case 'pro': return 100000;
      case 'vip': return Infinity;
      default: return config.trading.maxTradeAmount;
    }
  };

  const canUseAdvancedFeatures = () => {
    return user?.subscriptionTier !== 'free';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Execute Trade</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-1"
          >
            <Settings className="h-4 w-4" />
            <span>Advanced</span>
          </Button>
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Asset Selection */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Asset
            </label>
            <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-md">
              <span className="font-medium">{asset || selectedAsset}</span>
              <span className="text-sm text-text-secondary">
                {config.trading.supportedAssets.find(a => a.symbol === (asset || selectedAsset))?.name}
              </span>
            </div>
          </div>

          {/* Side Selection */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Side
            </label>
            <div className="flex space-x-2">
              <Button
                type="button"
                variant={formData.side === 'buy' ? 'default' : 'outline'}
                onClick={() => handleInputChange('side', 'buy')}
                className="flex-1"
              >
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Buy
              </Button>
              <Button
                type="button"
                variant={formData.side === 'sell' ? 'default' : 'outline'}
                onClick={() => handleInputChange('side', 'sell')}
                className="flex-1"
              >
                <ArrowUpDown className="h-4 w-4 mr-2 rotate-180" />
                Sell
              </Button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Amount
            </label>
            <input
              type="number"
              step="0.000001"
              min="0"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="0.0"
            />
            <p className="text-xs text-text-secondary mt-1">
              Max: {formatCurrency(getMaxTradeAmount())} ({user?.subscriptionTier || 'free'} tier)
            </p>
          </div>

          {/* Order Type */}
          {canUseAdvancedFeatures() && (
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Order Type
              </label>
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant={formData.orderType === 'market' ? 'default' : 'outline'}
                  onClick={() => handleInputChange('orderType', 'market')}
                  className="flex-1"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Market
                </Button>
                <Button
                  type="button"
                  variant={formData.orderType === 'limit' ? 'default' : 'outline'}
                  onClick={() => handleInputChange('orderType', 'limit')}
                  className="flex-1"
                >
                  Limit
                </Button>
              </div>
            </div>
          )}

          {/* Limit Price */}
          {formData.orderType === 'limit' && canUseAdvancedFeatures() && (
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Limit Price
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.limitPrice}
                onChange={(e) => handleInputChange('limitPrice', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0.00"
              />
            </div>
          )}

          {/* Advanced Settings */}
          {showAdvanced && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-md">
              <h4 className="font-medium text-text-primary">Advanced Settings</h4>
              
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Slippage Tolerance: {formData.slippageTolerance}%
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={formData.slippageTolerance}
                  onChange={(e) => handleInputChange('slippageTolerance', parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-text-secondary mt-1">
                  <span>0.1%</span>
                  <span>10%</span>
                </div>
              </div>
            </div>
          )}

          {/* Route Preview */}
          {routeData && (
            <div className="p-4 bg-blue-50 rounded-md">
              <h4 className="font-medium text-text-primary mb-2">Execution Route</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Price:</span>
                  <span className="font-mono">{formatCurrency(parseFloat(routeData.totalPrice))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Slippage:</span>
                  <span className={cn(
                    "font-mono",
                    Math.abs(routeData.estimatedSlippage) > 2 ? "text-red-600" : "text-green-600"
                  )}>
                    {routeData.estimatedSlippage.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Venues:</span>
                  <span>{routeData.venues.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Confidence:</span>
                  <span className={cn(
                    "font-medium",
                    routeData.confidence > 80 ? "text-green-600" : 
                    routeData.confidence > 60 ? "text-yellow-600" : "text-red-600"
                  )}>
                    {routeData.confidence.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Errors */}
          {errors.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center space-x-2 text-red-800">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">Validation Errors</span>
              </div>
              <ul className="mt-2 text-sm text-red-700">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading || isCalculatingRoute || !wallet?.isConnected}
            className="w-full"
          >
            {isLoading ? 'Executing...' : 
             isCalculatingRoute ? 'Calculating Route...' :
             !wallet?.isConnected ? 'Connect Wallet' :
             `${formData.side === 'buy' ? 'Buy' : 'Sell'} ${asset || selectedAsset}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default OrderExecutionForm;
