import { SORResult, VenueExecution, AggregatedOrderBook } from '@/types';
import { reservoirService } from './reservoir';
import { config } from '../config';

class SmartOrderRoutingService {
  /**
   * Find optimal execution route for a trade
   */
  async findOptimalRoute(
    asset: string,
    amount: string,
    side: 'buy' | 'sell',
    slippageTolerance: number = 0.5,
    maxVenues: number = 3
  ): Promise<SORResult> {
    try {
      // Get aggregated order book data
      const orderBooks = await reservoirService.getAggregatedOrderBook(asset);
      
      if (orderBooks.length === 0) {
        throw new Error('No liquidity data available for this asset');
      }

      // Calculate optimal routing across venues
      const route = await this.calculateOptimalRoute(
        orderBooks,
        parseFloat(amount),
        side,
        slippageTolerance,
        maxVenues
      );

      return route;
    } catch (error) {
      console.error('Error in smart order routing:', error);
      throw new Error('Failed to calculate optimal route');
    }
  }

  /**
   * Calculate the best execution route across multiple venues
   */
  private async calculateOptimalRoute(
    orderBooks: AggregatedOrderBook[],
    amount: number,
    side: 'buy' | 'sell',
    slippageTolerance: number,
    maxVenues: number
  ): Promise<SORResult> {
    const venues: VenueExecution[] = [];
    let remainingAmount = amount;
    let totalPrice = 0;
    let totalGas = 0;
    const routePath: string[] = [];

    // Sort venues by best price
    const sortedVenues = this.sortVenuesByPrice(orderBooks, side);

    for (const orderBook of sortedVenues.slice(0, maxVenues)) {
      if (remainingAmount <= 0) break;

      const orders = side === 'buy' ? orderBook.sellOrders : orderBook.buyOrders;
      if (orders.length === 0) continue;

      // Calculate how much we can fill from this venue
      const venueExecution = this.calculateVenueExecution(
        orderBook,
        remainingAmount,
        side
      );

      if (venueExecution.amount > 0) {
        venues.push(venueExecution);
        remainingAmount -= parseFloat(venueExecution.amount);
        totalPrice += parseFloat(venueExecution.price) * parseFloat(venueExecution.amount);
        totalGas += parseFloat(venueExecution.estimatedGas);
        routePath.push(orderBook.venue);
      }
    }

    // Calculate slippage
    const averagePrice = totalPrice / (amount - remainingAmount);
    const marketPrice = this.getMarketPrice(orderBooks, side);
    const estimatedSlippage = ((averagePrice - marketPrice) / marketPrice) * 100;

    // Calculate confidence score based on liquidity coverage and price impact
    const liquidityCoverage = (amount - remainingAmount) / amount;
    const priceImpact = Math.abs(estimatedSlippage);
    const confidence = Math.max(0, Math.min(100, 
      (liquidityCoverage * 70) + 
      (Math.max(0, 10 - priceImpact) * 3)
    ));

    return {
      venues,
      totalPrice: totalPrice.toString(),
      estimatedSlippage,
      estimatedGas: totalGas.toString(),
      route: routePath,
      confidence,
    };
  }

  /**
   * Calculate execution details for a specific venue
   */
  private calculateVenueExecution(
    orderBook: AggregatedOrderBook,
    targetAmount: number,
    side: 'buy' | 'sell'
  ): VenueExecution {
    const orders = side === 'buy' ? orderBook.sellOrders : orderBook.buyOrders;
    let fillAmount = 0;
    let weightedPrice = 0;
    let totalValue = 0;

    for (const order of orders) {
      if (fillAmount >= targetAmount) break;

      const orderAmount = parseFloat(order.amount);
      const orderPrice = parseFloat(order.price);
      const remainingToFill = targetAmount - fillAmount;
      const amountToTake = Math.min(orderAmount, remainingToFill);

      fillAmount += amountToTake;
      const orderValue = amountToTake * orderPrice;
      totalValue += orderValue;
      weightedPrice += orderValue;
    }

    const averagePrice = fillAmount > 0 ? totalValue / fillAmount : 0;
    
    // Estimate fees based on venue
    const feeRate = this.getVenueFeeRate(orderBook.venue);
    const fees = (totalValue * feeRate).toString();

    // Estimate gas cost
    const estimatedGas = this.estimateGasCost(orderBook.venue, fillAmount);

    return {
      venue: orderBook.venue,
      amount: fillAmount.toString(),
      price: averagePrice.toString(),
      fees,
      estimatedGas: estimatedGas.toString(),
    };
  }

  /**
   * Sort venues by best price for the given side
   */
  private sortVenuesByPrice(
    orderBooks: AggregatedOrderBook[],
    side: 'buy' | 'sell'
  ): AggregatedOrderBook[] {
    return orderBooks.sort((a, b) => {
      const aOrders = side === 'buy' ? a.sellOrders : a.buyOrders;
      const bOrders = side === 'buy' ? b.sellOrders : b.buyOrders;

      if (aOrders.length === 0) return 1;
      if (bOrders.length === 0) return -1;

      const aPrice = parseFloat(aOrders[0].price);
      const bPrice = parseFloat(bOrders[0].price);

      // For buy orders, we want the lowest sell price (best for buyer)
      // For sell orders, we want the highest buy price (best for seller)
      return side === 'buy' ? aPrice - bPrice : bPrice - aPrice;
    });
  }

  /**
   * Get market price for slippage calculation
   */
  private getMarketPrice(orderBooks: AggregatedOrderBook[], side: 'buy' | 'sell'): number {
    for (const orderBook of orderBooks) {
      const orders = side === 'buy' ? orderBook.sellOrders : orderBook.buyOrders;
      if (orders.length > 0) {
        return parseFloat(orders[0].price);
      }
    }
    return 0;
  }

  /**
   * Get fee rate for a specific venue
   */
  private getVenueFeeRate(venue: string): number {
    const provider = config.liquidityProviders.find(p => p.name === venue);
    return provider ? provider.fees.taker / 100 : 0.003; // Default 0.3%
  }

  /**
   * Estimate gas cost for a venue transaction
   */
  private estimateGasCost(venue: string, amount: number): number {
    // Base gas estimates for different venue types
    const gasEstimates: Record<string, number> = {
      'Uniswap V3': 150000,
      'Aerodrome': 120000,
      'BaseSwap': 110000,
      'default': 130000,
    };

    const baseGas = gasEstimates[venue] || gasEstimates.default;
    
    // Adjust for amount (larger amounts might require more gas)
    const amountMultiplier = Math.min(1.5, 1 + (amount / 1000));
    
    return Math.floor(baseGas * amountMultiplier);
  }

  /**
   * Simulate trade execution to validate routing
   */
  async simulateExecution(
    asset: string,
    amount: string,
    side: 'buy' | 'sell',
    route: SORResult
  ): Promise<{
    success: boolean;
    estimatedOutput: string;
    priceImpact: number;
    gasEstimate: string;
    warnings: string[];
  }> {
    try {
      const warnings: string[] = [];
      let estimatedOutput = '0';
      let priceImpact = 0;

      // Validate route feasibility
      if (route.venues.length === 0) {
        return {
          success: false,
          estimatedOutput: '0',
          priceImpact: 0,
          gasEstimate: '0',
          warnings: ['No viable execution venues found'],
        };
      }

      // Calculate total output
      let totalOutput = 0;
      let totalInput = 0;

      for (const venue of route.venues) {
        const venueAmount = parseFloat(venue.amount);
        const venuePrice = parseFloat(venue.price);
        
        if (side === 'buy') {
          totalOutput += venueAmount;
          totalInput += venueAmount * venuePrice;
        } else {
          totalOutput += venueAmount * venuePrice;
          totalInput += venueAmount;
        }
      }

      estimatedOutput = totalOutput.toString();
      
      // Calculate price impact
      const marketPrice = await this.getMarketPrice(
        await reservoirService.getAggregatedOrderBook(asset),
        side
      );
      
      const executionPrice = totalInput / (side === 'buy' ? totalOutput : totalInput);
      priceImpact = ((executionPrice - marketPrice) / marketPrice) * 100;

      // Add warnings based on analysis
      if (Math.abs(priceImpact) > 5) {
        warnings.push(`High price impact: ${priceImpact.toFixed(2)}%`);
      }

      if (route.confidence < 70) {
        warnings.push('Low confidence route - consider reducing trade size');
      }

      if (parseFloat(route.estimatedGas) > 500000) {
        warnings.push('High gas cost estimated');
      }

      return {
        success: true,
        estimatedOutput,
        priceImpact,
        gasEstimate: route.estimatedGas,
        warnings,
      };
    } catch (error) {
      console.error('Error simulating execution:', error);
      return {
        success: false,
        estimatedOutput: '0',
        priceImpact: 0,
        gasEstimate: '0',
        warnings: ['Simulation failed'],
      };
    }
  }

  /**
   * Get recommended slippage tolerance based on market conditions
   */
  async getRecommendedSlippage(asset: string, amount: string): Promise<number> {
    try {
      const orderBooks = await reservoirService.getAggregatedOrderBook(asset);
      
      if (orderBooks.length === 0) {
        return config.trading.defaultSlippageTolerance;
      }

      // Calculate market depth
      const totalLiquidity = orderBooks.reduce((sum, book) => {
        const buyLiquidity = book.buyOrders.reduce((s, o) => s + parseFloat(o.total), 0);
        const sellLiquidity = book.sellOrders.reduce((s, o) => s + parseFloat(o.total), 0);
        return sum + buyLiquidity + sellLiquidity;
      }, 0);

      const tradeSize = parseFloat(amount);
      const liquidityRatio = tradeSize / totalLiquidity;

      // Recommend higher slippage for larger trades relative to liquidity
      if (liquidityRatio > 0.1) return 2.0; // 2%
      if (liquidityRatio > 0.05) return 1.0; // 1%
      if (liquidityRatio > 0.01) return 0.5; // 0.5%
      
      return 0.3; // 0.3% for small trades
    } catch (error) {
      console.error('Error calculating recommended slippage:', error);
      return config.trading.defaultSlippageTolerance;
    }
  }
}

export const smartOrderRoutingService = new SmartOrderRoutingService();
