import React from 'react';
import { FrameHeaderProps } from '@/types';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store';
import { Wallet, Bell, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const FrameHeader: React.FC<FrameHeaderProps> = ({
  title,
  subtitle,
  variant = 'default',
}) => {
  const { wallet, notifications } = useAppStore();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className={cn(
      "w-full bg-surface border-b border-gray-200 px-4 py-3",
      "flex items-center justify-between",
      variant === 'default' && "shadow-sm"
    )}>
      {/* Left side - Title and subtitle */}
      <div className="flex flex-col">
        <h1 className="text-xl font-bold text-text-primary">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-text-secondary mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center space-x-2">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={() => {
            // Handle notifications click
            console.log('Show notifications');
          }}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>

        {/* Wallet Status */}
        <Button
          variant={wallet?.isConnected ? "outline" : "default"}
          size="sm"
          className="flex items-center space-x-2"
          onClick={() => {
            // Handle wallet connection
            console.log('Connect wallet');
          }}
        >
          <Wallet className="h-4 w-4" />
          <span className="hidden sm:inline">
            {wallet?.isConnected 
              ? `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`
              : 'Connect Wallet'
            }
          </span>
        </Button>

        {/* Settings */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            // Handle settings click
            console.log('Show settings');
          }}
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
};

export default FrameHeader;
