import axios from 'axios';
import { config } from '../config';
import { ReservoirOrderResponse, AggregatedOrderBook, OrderBookEntry } from '@/types';

class ReservoirService {
  private baseUrl: string;
  private apiKey: string;
  private axiosInstance;

  constructor() {
    this.baseUrl = config.apis.reservoir.baseUrl;
    this.apiKey = config.apis.reservoir.apiKey || '';
    
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'X-API-KEY': this.apiKey,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  }

  /**
   * Fetch aggregated order book data from multiple venues
   */
  async getAggregatedOrderBook(asset: string): Promise<AggregatedOrderBook[]> {
    try {
      const response = await this.axiosInstance.get<ReservoirOrderResponse>(
        config.apis.reservoir.endpoints.orders,
        {
          params: {
            contracts: asset,
            sortBy: 'price',
            limit: 50,
            includePrivate: false,
            includeMetadata: true,
          },
        }
      );

      return this.transformToAggregatedOrderBook(response.data, asset);
    } catch (error) {
      console.error('Error fetching order book from Reservoir:', error);
      throw new Error('Failed to fetch order book data');
    }
  }

  /**
   * Get real-time liquidity data for specific assets
   */
  async getLiquidityData(assets: string[]): Promise<AggregatedOrderBook[]> {
    try {
      const promises = assets.map(asset => this.getAggregatedOrderBook(asset));
      const results = await Promise.allSettled(promises);
      
      return results
        .filter((result): result is PromiseFulfilledResult<AggregatedOrderBook[]> => 
          result.status === 'fulfilled'
        )
        .flatMap(result => result.value);
    } catch (error) {
      console.error('Error fetching liquidity data:', error);
      throw new Error('Failed to fetch liquidity data');
    }
  }

  /**
   * Get market depth for a specific asset
   */
  async getMarketDepth(asset: string, depth: number = 20): Promise<{
    bids: OrderBookEntry[];
    asks: OrderBookEntry[];
    spread: number;
  }> {
    try {
      const orderBook = await this.getAggregatedOrderBook(asset);
      
      if (orderBook.length === 0) {
        return { bids: [], asks: [], spread: 0 };
      }

      const book = orderBook[0];
      const bids = book.buyOrders.slice(0, depth);
      const asks = book.sellOrders.slice(0, depth);
      
      const bestBid = bids.length > 0 ? parseFloat(bids[0].price) : 0;
      const bestAsk = asks.length > 0 ? parseFloat(asks[0].price) : 0;
      const spread = bestAsk > 0 && bestBid > 0 ? ((bestAsk - bestBid) / bestBid) * 100 : 0;

      return { bids, asks, spread };
    } catch (error) {
      console.error('Error fetching market depth:', error);
      throw new Error('Failed to fetch market depth');
    }
  }

  /**
   * Search for optimal liquidity providers based on criteria
   */
  async findOptimalProviders(
    asset: string,
    amount: string,
    side: 'buy' | 'sell'
  ): Promise<{
    provider: string;
    price: string;
    liquidity: string;
    fees: string;
    impact: number;
  }[]> {
    try {
      const orderBook = await this.getAggregatedOrderBook(asset);
      
      if (orderBook.length === 0) {
        return [];
      }

      const book = orderBook[0];
      const orders = side === 'buy' ? book.sellOrders : book.buyOrders;
      const targetAmount = parseFloat(amount);
      
      let remainingAmount = targetAmount;
      const providers: any[] = [];
      
      for (const order of orders) {
        if (remainingAmount <= 0) break;
        
        const orderAmount = parseFloat(order.amount);
        const fillAmount = Math.min(remainingAmount, orderAmount);
        const price = parseFloat(order.price);
        
        providers.push({
          provider: order.venue,
          price: order.price,
          liquidity: fillAmount.toString(),
          fees: (fillAmount * price * 0.003).toString(), // 0.3% fee estimate
          impact: ((price - parseFloat(orders[0].price)) / parseFloat(orders[0].price)) * 100,
        });
        
        remainingAmount -= fillAmount;
      }
      
      return providers;
    } catch (error) {
      console.error('Error finding optimal providers:', error);
      throw new Error('Failed to find optimal providers');
    }
  }

  /**
   * Transform Reservoir API response to our AggregatedOrderBook format
   */
  private transformToAggregatedOrderBook(
    data: ReservoirOrderResponse,
    asset: string
  ): AggregatedOrderBook[] {
    const venueMap = new Map<string, { buyOrders: OrderBookEntry[]; sellOrders: OrderBookEntry[] }>();
    
    // Group orders by venue
    data.orders.forEach(order => {
      const venue = order.source.name;
      
      if (!venueMap.has(venue)) {
        venueMap.set(venue, { buyOrders: [], sellOrders: [] });
      }
      
      const venueData = venueMap.get(venue)!;
      const orderEntry: OrderBookEntry = {
        price: order.price.amount.decimal.toString(),
        amount: order.quantityRemaining.toString(),
        total: (order.price.amount.decimal * order.quantityRemaining).toString(),
        venue: venue,
      };
      
      if (order.side === 'bid') {
        venueData.buyOrders.push(orderEntry);
      } else {
        venueData.sellOrders.push(orderEntry);
      }
    });
    
    // Convert to AggregatedOrderBook array
    return Array.from(venueMap.entries()).map(([venue, orders]) => ({
      venue,
      asset,
      buyOrders: orders.buyOrders.sort((a, b) => parseFloat(b.price) - parseFloat(a.price)),
      sellOrders: orders.sellOrders.sort((a, b) => parseFloat(a.price) - parseFloat(b.price)),
      lastUpdate: new Date(),
    }));
  }

  /**
   * Get historical price data for analysis
   */
  async getHistoricalData(asset: string, timeframe: '1h' | '24h' | '7d' = '24h'): Promise<{
    timestamp: number;
    price: number;
    volume: number;
  }[]> {
    try {
      // Note: Reservoir doesn't provide historical data directly
      // This would typically integrate with a different service or cache
      // For now, return mock data structure
      const now = Date.now();
      const interval = timeframe === '1h' ? 60000 : timeframe === '24h' ? 3600000 : 86400000;
      const points = timeframe === '1h' ? 60 : timeframe === '24h' ? 24 : 7;
      
      return Array.from({ length: points }, (_, i) => ({
        timestamp: now - (points - i) * interval,
        price: 2000 + Math.random() * 100, // Mock price data
        volume: Math.random() * 1000000,
      }));
    } catch (error) {
      console.error('Error fetching historical data:', error);
      return [];
    }
  }

  /**
   * Check service health
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.axiosInstance.get('/health', { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      console.error('Reservoir service health check failed:', error);
      return false;
    }
  }
}

export const reservoirService = new ReservoirService();
