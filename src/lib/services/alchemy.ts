import axios from 'axios';
import { config } from '../config';
import { AlchemyBalanceResponse, AlchemyTokenBalance } from '@/types';

class AlchemyService {
  private baseUrl: string;
  private apiKey: string;
  private axiosInstance;

  constructor() {
    this.baseUrl = config.apis.alchemy.baseUrl;
    this.apiKey = config.apis.alchemy.apiKey || '';
    
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });
  }

  /**
   * Get token balances for a wallet address
   */
  async getTokenBalances(address: string, contractAddresses?: string[]): Promise<AlchemyBalanceResponse> {
    try {
      const endpoint = config.apis.alchemy.endpoints.getTokenBalances.replace('{apiKey}', this.apiKey);
      
      const response = await this.axiosInstance.post(endpoint, {
        jsonrpc: '2.0',
        id: 1,
        method: 'alchemy_getTokenBalances',
        params: [
          address,
          contractAddresses || 'DEFAULT_TOKENS'
        ]
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return {
        address,
        tokenBalances: response.data.result.tokenBalances.map((balance: any) => ({
          contractAddress: balance.contractAddress,
          tokenBalance: balance.tokenBalance,
          error: balance.error,
        })),
      };
    } catch (error) {
      console.error('Error fetching token balances from Alchemy:', error);
      throw new Error('Failed to fetch token balances');
    }
  }

  /**
   * Get asset transfers for a wallet address
   */
  async getAssetTransfers(
    address: string,
    options: {
      fromBlock?: string;
      toBlock?: string;
      category?: ('external' | 'internal' | 'erc20' | 'erc721' | 'erc1155')[];
      maxCount?: number;
      order?: 'asc' | 'desc';
    } = {}
  ): Promise<{
    transfers: Array<{
      blockNum: string;
      hash: string;
      from: string;
      to: string;
      value: number;
      asset: string;
      category: string;
      rawContract: {
        value: string;
        address: string;
        decimal: string;
      };
    }>;
  }> {
    try {
      const endpoint = config.apis.alchemy.endpoints.getAssetTransfers.replace('{apiKey}', this.apiKey);
      
      const response = await this.axiosInstance.post(endpoint, {
        jsonrpc: '2.0',
        id: 1,
        method: 'alchemy_getAssetTransfers',
        params: [{
          fromAddress: address,
          toAddress: address,
          category: options.category || ['external', 'erc20'],
          fromBlock: options.fromBlock || '0x0',
          toBlock: options.toBlock || 'latest',
          maxCount: options.maxCount || 100,
          order: options.order || 'desc',
        }]
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return {
        transfers: response.data.result.transfers || [],
      };
    } catch (error) {
      console.error('Error fetching asset transfers from Alchemy:', error);
      throw new Error('Failed to fetch asset transfers');
    }
  }

  /**
   * Get token metadata
   */
  async getTokenMetadata(contractAddress: string): Promise<{
    name: string;
    symbol: string;
    decimals: number;
    logo?: string;
  }> {
    try {
      const endpoint = config.apis.alchemy.endpoints.getTokenMetadata.replace('{apiKey}', this.apiKey);
      
      const response = await this.axiosInstance.post(endpoint, {
        jsonrpc: '2.0',
        id: 1,
        method: 'alchemy_getTokenMetadata',
        params: [contractAddress]
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      const metadata = response.data.result;
      return {
        name: metadata.name || 'Unknown Token',
        symbol: metadata.symbol || 'UNKNOWN',
        decimals: metadata.decimals || 18,
        logo: metadata.logo,
      };
    } catch (error) {
      console.error('Error fetching token metadata from Alchemy:', error);
      throw new Error('Failed to fetch token metadata');
    }
  }

  /**
   * Get current gas prices
   */
  async getGasPrices(): Promise<{
    slow: string;
    standard: string;
    fast: string;
    instant: string;
  }> {
    try {
      const response = await this.axiosInstance.post(`/v2/${this.apiKey}`, {
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_gasPrice',
        params: []
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      const gasPrice = parseInt(response.data.result, 16);
      
      // Estimate different gas price tiers (in gwei)
      const gasPriceGwei = gasPrice / 1e9;
      
      return {
        slow: (gasPriceGwei * 0.8).toFixed(2),
        standard: gasPriceGwei.toFixed(2),
        fast: (gasPriceGwei * 1.2).toFixed(2),
        instant: (gasPriceGwei * 1.5).toFixed(2),
      };
    } catch (error) {
      console.error('Error fetching gas prices from Alchemy:', error);
      throw new Error('Failed to fetch gas prices');
    }
  }

  /**
   * Get transaction receipt
   */
  async getTransactionReceipt(txHash: string): Promise<{
    status: string;
    blockNumber: string;
    gasUsed: string;
    effectiveGasPrice: string;
    from: string;
    to: string;
    logs: any[];
  } | null> {
    try {
      const response = await this.axiosInstance.post(`/v2/${this.apiKey}`, {
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getTransactionReceipt',
        params: [txHash]
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result;
    } catch (error) {
      console.error('Error fetching transaction receipt from Alchemy:', error);
      throw new Error('Failed to fetch transaction receipt');
    }
  }

  /**
   * Estimate gas for a transaction
   */
  async estimateGas(transaction: {
    from: string;
    to: string;
    value?: string;
    data?: string;
  }): Promise<string> {
    try {
      const response = await this.axiosInstance.post(`/v2/${this.apiKey}`, {
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_estimateGas',
        params: [transaction]
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result;
    } catch (error) {
      console.error('Error estimating gas from Alchemy:', error);
      throw new Error('Failed to estimate gas');
    }
  }

  /**
   * Get current block number
   */
  async getCurrentBlockNumber(): Promise<number> {
    try {
      const response = await this.axiosInstance.post(`/v2/${this.apiKey}`, {
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_blockNumber',
        params: []
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return parseInt(response.data.result, 16);
    } catch (error) {
      console.error('Error fetching block number from Alchemy:', error);
      throw new Error('Failed to fetch current block number');
    }
  }

  /**
   * Send raw transaction
   */
  async sendRawTransaction(signedTx: string): Promise<string> {
    try {
      const response = await this.axiosInstance.post(`/v2/${this.apiKey}`, {
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_sendRawTransaction',
        params: [signedTx]
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result;
    } catch (error) {
      console.error('Error sending transaction via Alchemy:', error);
      throw new Error('Failed to send transaction');
    }
  }

  /**
   * Get wallet's trading history
   */
  async getTradingHistory(address: string, limit: number = 50): Promise<{
    trades: Array<{
      hash: string;
      timestamp: number;
      from: string;
      to: string;
      asset: string;
      amount: string;
      price: string;
      type: 'buy' | 'sell';
      venue: string;
    }>;
  }> {
    try {
      const transfers = await this.getAssetTransfers(address, {
        category: ['erc20'],
        maxCount: limit,
        order: 'desc',
      });

      // Transform transfers into trading history format
      const trades = transfers.transfers.map(transfer => ({
        hash: transfer.hash,
        timestamp: parseInt(transfer.blockNum, 16),
        from: transfer.from,
        to: transfer.to,
        asset: transfer.asset,
        amount: transfer.value.toString(),
        price: '0', // Would need additional price data
        type: transfer.from.toLowerCase() === address.toLowerCase() ? 'sell' as const : 'buy' as const,
        venue: 'Unknown', // Would need to identify DEX from transaction data
      }));

      return { trades };
    } catch (error) {
      console.error('Error fetching trading history from Alchemy:', error);
      throw new Error('Failed to fetch trading history');
    }
  }

  /**
   * Check service health
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.getCurrentBlockNumber();
      return true;
    } catch (error) {
      console.error('Alchemy service health check failed:', error);
      return false;
    }
  }
}

export const alchemyService = new AlchemyService();
