# Liquidity Weaver

**Aggregate diverse crypto liquidity and execute trades intelligently.**

A production-ready Base Mini App that provides unified liquidity aggregation and smart order routing for crypto traders and DeFi users.

## 🚀 Features

### Core Features
- **Aggregated Order Book View**: Consolidates real-time buy and sell orders from multiple DEXs and liquidity pools
- **Smart Order Routing (SOR)**: Automatically routes orders to venues with best price and lowest slippage
- **AI-Powered Liquidity Provider Discovery**: Uses AI to identify and recommend optimal liquidity providers

### Technical Features
- **Real-time Data**: Live order book updates from multiple venues
- **Wallet Integration**: Seamless wallet connection via WalletConnect
- **Responsive Design**: Optimized for mobile and desktop
- **Production Ready**: Built with Next.js 14, TypeScript, and Tailwind CSS

## 🛠 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: Zustand
- **APIs**: Reservoir, Alchemy, OpenAI, Base RPC
- **Blockchain**: Base Network
- **Wallet**: WalletConnect integration

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd liquidity-weaver
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your API keys:
   - `NEXT_PUBLIC_RESERVOIR_API_KEY`: Get from [Reservoir](https://docs.reservoir.tools/)
   - `NEXT_PUBLIC_ALCHEMY_API_KEY`: Get from [Alchemy](https://www.alchemy.com/)
   - `NEXT_PUBLIC_OPENAI_API_KEY`: Get from [OpenAI](https://platform.openai.com/)
   - `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: Get from [WalletConnect](https://cloud.walletconnect.com/)

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── layout/           # Layout components
│   ├── liquidity/        # Liquidity-related components
│   ├── trading/          # Trading components
│   └── ui/               # Reusable UI components
├── lib/                  # Utilities and services
│   ├── services/         # API services
│   ├── config.ts         # App configuration
│   └── utils.ts          # Utility functions
├── store/                # Zustand stores
├── types/                # TypeScript type definitions
└── hooks/                # Custom React hooks
```

## 🔧 Configuration

### Supported Assets
The app supports the following assets by default:
- ETH (Ethereum)
- USDC (USD Coin)
- WETH (Wrapped Ethereum)

Add more assets in `src/lib/config.ts`:

```typescript
supportedAssets: [
  {
    symbol: 'ETH',
    name: 'Ethereum',
    address: '0x0000000000000000000000000000000000000000',
    decimals: 18,
  },
  // Add more assets...
]
```

### Subscription Tiers
- **Free**: Up to $1,000 trading volume, basic features
- **Starter**: Up to $10,000 trading volume, advanced order types
- **Pro**: Up to $100,000 trading volume, full features
- **VIP**: Unlimited volume, custom pricing

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- DigitalOcean App Platform

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_APP_URL` | Application URL | Yes |
| `NEXT_PUBLIC_RESERVOIR_API_KEY` | Reservoir API key | Yes |
| `NEXT_PUBLIC_ALCHEMY_API_KEY` | Alchemy API key | Yes |
| `NEXT_PUBLIC_OPENAI_API_KEY` | OpenAI API key | Optional |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | WalletConnect project ID | Yes |
| `NEXT_PUBLIC_BASE_RPC_URL` | Base network RPC URL | Yes |
| `NEXT_PUBLIC_CHAIN_ID` | Chain ID (8453 for Base) | Yes |

## 📱 Base Mini App Integration

This app is designed as a Base Mini App and includes:

- **Frame Actions**: Connect Wallet, View Liquidity, Initiate Trade
- **Primary Button**: "View Aggregated Data" - Navigate to Liquidity View
- **Notifications**: Trade confirmations and liquidity alerts
- **Responsive Design**: Optimized for mobile frames

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🔍 API Documentation

### Reservoir API
- **Purpose**: Fetch real-time liquidity data
- **Endpoint**: `/orders/v3`
- **Docs**: https://docs.reservoir.tools/

### Alchemy API
- **Purpose**: Blockchain interactions
- **Endpoints**: `/v2/{apiKey}/getAssetTransfers`, `/v2/{apiKey}/alchemy_getTokenBalances`
- **Docs**: https://docs.alchemy.com/alchemy/

### OpenAI API
- **Purpose**: AI-powered features
- **Endpoint**: `/v1/chat/completions`
- **Docs**: https://platform.openai.com/docs/api-reference

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, please:
1. Check the [documentation](docs/)
2. Search [existing issues](issues)
3. Create a [new issue](issues/new) if needed

## 🙏 Acknowledgments

- [Reservoir Protocol](https://reservoir.tools/) for liquidity data
- [Alchemy](https://www.alchemy.com/) for blockchain infrastructure
- [Base](https://base.org/) for the L2 network
- [shadcn/ui](https://ui.shadcn.com/) for UI components

---

**Built with ❤️ for the Base ecosystem**
