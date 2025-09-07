import React from 'react';
import { LiquidityTableProps, OrderBookEntry } from '@/types';
import { cn, formatCurrency, formatTokenAmount, formatTimeAgo } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, TrendingUp, TrendingDown } from 'lucide-react';

export const LiquidityTable: React.FC<LiquidityTableProps> = ({
  data,
  variant = 'default',
  onRowClick,
}) => {
  const [sortBy, setSortBy] = React.useState<'price' | 'amount' | 'venue'>('price');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');

  // Flatten and combine all order book entries
  const allEntries = React.useMemo(() => {
    const entries: (OrderBookEntry & { 
      side: 'buy' | 'sell'; 
      asset: string; 
      lastUpdate: Date;
    })[] = [];
    
    data.forEach(orderBook => {
      orderBook.buyOrders.forEach(order => {
        entries.push({
          ...order,
          side: 'buy',
          asset: orderBook.asset,
          lastUpdate: orderBook.lastUpdate,
        });
      });
      
      orderBook.sellOrders.forEach(order => {
        entries.push({
          ...order,
          side: 'sell',
          asset: orderBook.asset,
          lastUpdate: orderBook.lastUpdate,
        });
      });
    });
    
    return entries;
  }, [data]);

  // Sort entries
  const sortedEntries = React.useMemo(() => {
    return [...allEntries].sort((a, b) => {
      let aValue: number | string;
      let bValue: number | string;
      
      switch (sortBy) {
        case 'price':
          aValue = parseFloat(a.price);
          bValue = parseFloat(b.price);
          break;
        case 'amount':
          aValue = parseFloat(a.amount);
          bValue = parseFloat(b.amount);
          break;
        case 'venue':
          aValue = a.venue;
          bValue = b.venue;
          break;
        default:
          return 0;
      }
      
      if (typeof aValue === 'string') {
        return sortOrder === 'asc' 
          ? aValue.localeCompare(bValue as string)
          : (bValue as string).localeCompare(aValue);
      }
      
      return sortOrder === 'asc' 
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });
  }, [allEntries, sortBy, sortOrder]);

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const handleRowClick = (entry: OrderBookEntry) => {
    onRowClick?.(entry);
  };

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <p className="text-text-secondary">No liquidity data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      variant === 'compact' && "shadow-sm"
    )}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Aggregated Liquidity</span>
          <span className="text-sm font-normal text-text-secondary">
            {sortedEntries.length} orders across {data.length} venues
          </span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('venue')}
                    className="flex items-center space-x-1 font-medium"
                  >
                    <span>Venue</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </th>
                
                <th className="px-4 py-3 text-left">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('price')}
                    className="flex items-center space-x-1 font-medium"
                  >
                    <span>Price</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </th>
                
                <th className="px-4 py-3 text-left">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('amount')}
                    className="flex items-center space-x-1 font-medium"
                  >
                    <span>Amount</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </th>
                
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Side</th>
                <th className="px-4 py-3 text-left">Updated</th>
              </tr>
            </thead>
            
            <tbody>
              {sortedEntries.slice(0, variant === 'compact' ? 10 : 50).map((entry, index) => (
                <tr
                  key={`${entry.venue}-${entry.price}-${index}`}
                  className={cn(
                    "border-b hover:bg-gray-50 transition-colors cursor-pointer",
                    entry.side === 'buy' && "border-l-2 border-l-green-500",
                    entry.side === 'sell' && "border-l-2 border-l-red-500"
                  )}
                  onClick={() => handleRowClick(entry)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{entry.venue}</span>
                      <span className="text-xs text-text-secondary">
                        {entry.asset}
                      </span>
                    </div>
                  </td>
                  
                  <td className="px-4 py-3">
                    <span className="font-mono">
                      {formatCurrency(parseFloat(entry.price))}
                    </span>
                  </td>
                  
                  <td className="px-4 py-3">
                    <span className="font-mono">
                      {formatTokenAmount(entry.amount)}
                    </span>
                  </td>
                  
                  <td className="px-4 py-3">
                    <span className="font-mono">
                      {formatCurrency(parseFloat(entry.total))}
                    </span>
                  </td>
                  
                  <td className="px-4 py-3">
                    <div className={cn(
                      "flex items-center space-x-1",
                      entry.side === 'buy' && "text-green-600",
                      entry.side === 'sell' && "text-red-600"
                    )}>
                      {entry.side === 'buy' ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      <span className="capitalize font-medium">
                        {entry.side}
                      </span>
                    </div>
                  </td>
                  
                  <td className="px-4 py-3">
                    <span className="text-sm text-text-secondary">
                      {formatTimeAgo(entry.lastUpdate)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {sortedEntries.length > (variant === 'compact' ? 10 : 50) && (
          <div className="p-4 border-t bg-gray-50">
            <p className="text-sm text-text-secondary text-center">
              Showing {variant === 'compact' ? 10 : 50} of {sortedEntries.length} orders
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LiquidityTable;
