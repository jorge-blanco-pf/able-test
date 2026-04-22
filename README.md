# Real-Time Cryptocurrency Dashboard

A modern, full-stack application that displays live exchange rates for cryptocurrency pairs using real-time WebSocket connections. Built with NestJS, React, and Finnhub API.

## 📊 Features

- **Real-time Exchange Rate Tracking**
  - ETH/USDC, ETH/USDT, and ETH/BTC pairs
  - Live price updates via WebSocket connections
  - Hourly average calculations

- **Interactive Dashboard**
  - Real-time price cards displaying current rates
  - Live charts showing price history and hourly averages
  - Connection status indicator
  - Auto-reconnection with exponential backoff

- **Error Handling & Recovery**
  - Graceful error handling for connection failures
  - Automatic reconnection attempts
  - User-friendly error messages
  - Connection timeout detection

- **Production Ready**
  - TypeScript for type safety
  - Proper logging and monitoring
  - CORS configuration
  - Environment-based configuration

## 🏗️ Architecture

### Backend (NestJS)
- **Finnhub WebSocket Service**: Connects to Finnhub real-time API and manages subscriptions
- **Exchange Rate Service**: Manages SSE client connections and broadcasts price updates
- **Exchange Rate Controller**: Provides HTTP endpoints for SSE streaming and REST queries
- **Data Aggregation**: Calculates hourly averages from received rates
- **Connection Management**: Handles reconnection logic and error states

### Frontend (React + TypeScript)
- **Dashboard Component**: Main UI orchestrating real-time updates
- **Price Cards**: Display current rates and hourly averages
- **Charts**: Recharts-based visualizations for price history
- **EventSource Service**: Manages SSE client connections
- **Error Handling**: Connection state management and error recovery

## 🚀 Getting Started

### Prerequisites

- Node.js v20.16.0 or higher
- npm v10.8.1 or higher
- A Finnhub API key (free tier available)

### 1. Obtain Finnhub API Key

1. Visit [Finnhub.io](https://finnhub.io)
2. Sign up for a free account
3. Navigate to your dashboard
4. Copy your API key from the dashboard
5. **Note**: The free tier supports up to 60 requests/minute

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your Finnhub API key
# FINNHUB_API_KEY=your_api_key_here
# PORT=3001
```

#### Backend Scripts

```bash
# Development mode (with hot reload)
npm run dev

# Build for production
npm build

# Run production build
npm start
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Frontend runs on http://localhost:3000 by default
```

#### Frontend Scripts

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📋 Environment Variables

### Backend (.env)

```env
# Finnhub API Configuration
FINNHUB_API_KEY=your_api_key_here

# Server Configuration
PORT=3001
NODE_ENV=development
```

## 🔄 Running Both Services

### Option 1: Run in Separate Terminals

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:3000`

### Option 2: Production Build

```bash
# Build backend
cd backend
npm run build

# Build frontend
cd frontend
npm run build

# Run backend (in one terminal)
npm start

# Serve frontend with your preferred web server
# OR use a static server like:
npx http-server dist
```

## 🔌 API & Server-Sent Events

### REST Endpoints

**Get current rates:**
```bash
GET /api/rates/current
# Returns: Array<ExchangeRate>
```

**Get connected clients count:**
```bash
GET /api/rates/clients
# Returns: { clients: number }
```

### Server-Sent Events (SSE)

**Connect to SSE stream:**
```javascript
const eventSource = new EventSource('http://localhost:3001/api/rates/stream');

// Listen for current rates on connection
eventSource.addEventListener('current-rates', (event) => {
  const rates = JSON.parse(event.data);
  console.log('Current rates:', rates);
});

// Listen for real-time price updates
eventSource.addEventListener('price-update', (event) => {
  const rate = JSON.parse(event.data);
  console.log('Price update:', rate);
  // rate: { symbol, price, timestamp, hourlyAverage }
});

// Listen for batch rate updates
eventSource.addEventListener('rates-update', (event) => {
  const rates = JSON.parse(event.data);
  console.log('Rates updated:', rates);
});

// Listen for connection status changes
eventSource.addEventListener('connection-status', (event) => {
  const { status } = JSON.parse(event.data);
  console.log('Finnhub status:', status);
  // status: 'connecting' | 'connected' | 'disconnected'
});

// Handle errors
eventSource.onerror = (error) => {
  console.error('SSE connection error:', error);
  eventSource.close();
};
```

## 📊 Data Structure

### ExchangeRate Interface

```typescript
interface ExchangeRate {
  symbol: string;          // e.g., "ETHUSDC"
  price: number;          // Current price
  timestamp: number;      // Unix timestamp
  hourlyAverage: number;  // Average price over last hour
}
```

## 🛠️ Technical Stack

### Backend
- **Framework**: NestJS with TypeScript
- **Real-time**: Server-Sent Events (SSE)
- **Data Source**: Finnhub WebSocket API
- **Runtime**: Node.js

### Frontend
- **Framework**: React 19.x with TypeScript
- **Build Tool**: Vite
- **Charts**: Recharts
- **Real-time**: EventSource (SSE API)
- **HTTP Client**: Axios

## 📈 Scaling & Performance

- **Data Retention**: Frontend keeps last 100 price points per symbol
- **Update Rate**: Real-time updates as prices change (limited by API rate)
- **Connection Pooling**: Socket.IO handles multiple clients efficiently
- **Memory Efficient**: Automatic pruning of old data points

## 🔍 Monitoring & Logging

### Backend Logs

The application logs:
- WebSocket connection events
- Subscription confirmations
- Price update statistics
- Connection failures and recovery attempts
- Message parsing errors

### Frontend Logs

- Connection state changes
- Data reception events
- Errors and reconnection attempts

## 🐛 Troubleshooting

### Backend Won't Connect to Finnhub

1. **Check API Key**: Ensure your API key is correct and has not expired
2. **Rate Limit**: Free tier is limited to 60 requests/minute
3. **Network**: Check your internet connection
4. **Firewall**: Ensure port 3001 is accessible

### Frontend Can't Connect to Backend

1. **Check Backend Status**: Verify backend is running on port 3001
2. **CORS Issues**: Backend has CORS enabled for localhost:3000
3. **Firewall**: Ensure port 3001 is not blocked
4. **Frontend URL**: Check that `socketService.connect()` uses correct URL

### No Price Updates

1. **Check Finnhub**: Ensure your Finnhub subscription is active
2. **Verify Symbols**: ETHUSDC, ETHUSD, ETHBTC are the subscribed pairs
3. **Logs**: Check backend and frontend console for errors
4. **Rate Limiting**: May hit free tier rate limit (60/min)

## 📝 Project Structure

```
able-test/
├── backend/
│   ├── src/
│   │   ├── main.ts                 # Entry point
│   │   ├── app.module.ts           # NestJS module
│   │   ├── exchange-rate.gateway.ts # WebSocket gateway
│   │   ├── finnhub.service.ts      # Finnhub API service
│   │   └── exchange-rate.types.ts  # TypeScript interfaces
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx                  # React entry point
│   │   ├── App.tsx                   # Main app component
│   │   ├── App.css                   # Global styles
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript interfaces
│   │   ├── services/
│   │   │   └── socket.ts             # Socket.IO client service
│   │   └── components/
│   │       ├── Dashboard.tsx         # Main dashboard
│   │       ├── RateCard.tsx          # Rate display card
│   │       └── Chart.tsx             # Price chart
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
│
└── README.md
```

## 🔐 Security Considerations

- API keys are stored in `.env` files (never commit)
- CORS is configured to allow only localhost:3000 in development
- WebSocket connections use Socket.IO with built-in security
- Environment variables are properly isolated

## 📦 Dependencies

### Backend Key Packages
- `@nestjs/*`: ^11.1.19
- `ws`: ^8.20.0 (WebSocket client)
- `socket.io`: ^4.8.3 (WebSocket server)
- `class-validator`: ^0.15.1

### Frontend Key Packages
- `react`: ^19.2.5
- `react-dom`: ^19.2.5
- `recharts`: ^3.8.1
- `socket.io-client`: ^4.8.3
- `axios`: ^1.15.2

## 📄 License

MIT

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review console logs for error details
3. Verify Finnhub API is accessible
4. Ensure all environment variables are correctly set

## 🚀 Future Enhancements

- [ ] Additional cryptocurrency pairs
- [ ] Historical data persistence (database)
- [ ] Advanced charting options (TradingView charts)
- [ ] Price alerts and notifications
- [ ] Portfolio tracking
- [ ] User authentication
- [ ] Docker containerization
- [ ] Kubernetes deployment configs

---

**Happy tracking!** 📈
