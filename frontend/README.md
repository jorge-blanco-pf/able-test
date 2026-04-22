# Frontend - Real-Time Cryptocurrency Dashboard

React-based dashboard that displays live cryptocurrency exchange rates with real-time charts and updates via Server-Sent Events (SSE).

## 📋 Overview

The frontend application provides:
- Real-time exchange rate display for ETH/USDC, ETH/USDT, ETH/BTC
- Interactive charts showing price history and hourly averages
- Connection status monitoring
- Automatic reconnection with error recovery
- Responsive, mobile-friendly UI

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Development mode (runs on http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
src/
├── main.tsx                  # React entry point
├── App.tsx                   # Main app component
├── App.css                   # Global styles
├── components/
│   ├── Dashboard.tsx         # Main dashboard orchestrator
│   ├── RateCard.tsx          # Individual rate display
│   └── Chart.tsx             # Recharts price visualization
├── services/
│   └── socket.ts             # EventSource (SSE) client management
└── types/
    └── index.ts              # TypeScript interfaces

index.html                     # HTML entry point
vite.config.ts               # Vite build configuration
tsconfig.json                # TypeScript configuration
```

## 🔧 Configuration

### Environment

The frontend connects to backend at `http://localhost:3001` by default. This can be customized in [src/services/socket.ts](src/services/socket.ts):

```typescript
await socketService.connect('http://localhost:3001');
```

For production, update the connection URL to your deployed backend.

## 🎨 Components

### Dashboard

Main orchestrator component that:
- Manages connection lifecycle
- Handles real-time price updates
- Maintains price history
- Displays error states
- Shows connection status

**Props**: None (uses Socket service singleton)

### RateCard

Displays individual exchange rate information:
- Current price
- Hourly average
- Last update timestamp
- Loading state

**Props**:
- `rate`: ExchangeRate | null
- `isLoading`: boolean

### Chart

Renders interactive price history chart:
- Current price line
- Hourly average line
- Time-based X-axis
- Tooltip on hover
- Responsive sizing

**Props**:
- `data`: PriceHistoryPoint[]
- `symbol`: string
- `title?`: string

## 🔌 EventSource Service

Singleton service managing Server-Sent Events connections:

**Methods**:
- `connect(url)`: Establish SSE connection
- `disconnect()`: Close connection
- `on(event, callback)`: Register event listener
- `off(event, callback)`: Remove event listener
- `subscribe(symbols)`: Compatibility method (SSE is server-initiated)
- `getRates()`: Compatibility method (rates continuously stream)
- `isConnected()`: Check connection status

**Usage**:
```typescript
import eventSourceService from './services/socket';

// Connect to SSE stream
await eventSourceService.connect();

// Listen for events
eventSourceService.on('price-update', (rate) => {
  console.log(`${rate.symbol}: ${rate.price}`);
});

// For compatibility, subscribe doesn't need to be called
// The server automatically streams all subscribed symbols
```

## 📊 Data Flow

```
Backend (SSE)
    ↓ (price-update event)
    ↓
Socket Service
    ↓ (triggers listeners)
    ↓
Dashboard Component
    ├─ Updates rates state
    ├─ Updates price history
    └─ Re-renders UI
    ↓
RateCards & Charts
    ├─ Display current prices
    └─ Show price history
```

## 🎯 Key Features

### Real-time Updates

Price updates stream directly to the UI with minimal latency:
```typescript
socketService.on('price-update', (rate: ExchangeRate) => {
  // Updates happen in real-time as data arrives
  setRates(prevRates => {
    const newRates = new Map(prevRates);
    newRates.set(rate.symbol, rate);
    return newRates;
  });
});
```

### Connection Management

- Displays connection status (connecting/connected/disconnected)
- Visual indicator (green dot = connected)
- Automatic reconnection with backoff
- Error messages with retry button

### Error Handling

```typescript
- Network errors → User-friendly error message
- Connection timeout → Reconnect button shown
- Invalid data → Gracefully ignored
- Server unavailable → Retry option provided
```

### Price History Tracking

- Maintains last 100 price points per symbol
- Calculates averages over the chart window
- Automatically prunes old data for performance
- Displays both current price and hourly average

## 🎨 Styling

The dashboard uses inline styles for simplicity and component-scoped CSS for consistency:

- **Color Scheme**:
  - Primary: #2196F3 (Blue)
  - Success: #4caf50 (Green) - Connected
  - Warning: #ff9800 (Orange) - Connecting
  - Error: #f44336 (Red) - Disconnected/Error

- **Responsive Design**: CSS Grid with auto-fit columns
- **Dark Mode**: Can be added by updating color variables

## 🔄 Connection States

### Connecting
- User sees "Connecting..." message
- Loading spinner (optional)
- UI is ready but grayed out

### Connected
- Green indicator
- Real-time data flows
- Charts populate with history
- "Connected" status shown

### Disconnected
- Red indicator
- Error message displayed
- Retry button available
- Previous data remains visible

## 📈 Performance Tips

1. **Data Limit**: Dashboard keeps last 100 points per symbol
2. **Update Rate**: Optimized for 60 updates/minute
3. **Re-renders**: React prevents unnecessary re-renders via proper state management
4. **Memory**: Circular buffer prevents unbounded growth

## 🧪 Testing Connection

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `npm run dev`
3. Open browser to `http://localhost:3000`
4. Check browser console for connection logs
5. Verify price updates appear in cards and charts

## 🛠️ Customization

### Change Symbols

Edit Dashboard.tsx:
```typescript
const SYMBOLS = ['ETHUSDC', 'ETHUSD', 'ETHBTC']; // Modify this array
```

### Update Styling

Modify color scheme in Dashboard.tsx:
```typescript
backgroundColor: '#2196F3', // Change primary color
color: '#333', // Change text color
```

### Add More Charts

Add new Chart components:
```typescript
<Chart 
  symbol="ETHUSDC" 
  data={priceHistory.get('ETHUSDC') || []}
  title="ETH to USDC"
/>
```

## 🐛 Troubleshooting

### Can't Connect to Backend

1. **Check Backend Running**:
   ```bash
   curl http://localhost:3001
   ```

2. **Check CORS**: Backend should allow localhost:3000

3. **Check Port**: Verify backend is on 3001

4. **Check Firewall**: May need to open ports

### No Price Updates

1. **Check WebSocket Connection**: Browser DevTools → Network → WS
2. **Check Backend Logs**: Look for price update messages
3. **Check Finnhub API**: Verify API key is active
4. **Check Rate Limit**: Free tier = 60 requests/min

### Charts Not Showing

1. **Check Data**: Open DevTools Console and inspect price history state
2. **Check Recharts**: Verify chart data structure is correct
3. **Check Component**: Ensure Chart component is rendering

### Memory Leaks

Frontend automatically manages memory:
- Limits data to 100 points per symbol
- Cleans up socket listeners on unmount
- Uses React.StrictMode for detecting issues

## 📚 Dependencies

- **react**: UI framework
- **react-dom**: React DOM renderer
- **typescript**: Type safety
- **vite**: Build tool and dev server
- **recharts**: Charting library (data visualization)
- **axios**: HTTP client (optional, prepared for future use)

**Note**: EventSource (SSE) is a built-in browser API, no additional library needed.

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
```

Output goes to `dist/` directory. Deploy using:

- Netlify (connect GitHub repo)
- Vercel
- GitHub Pages
- Your own web server (nginx, Apache)
- Docker container

### Environment Variables

For production, update backend URL:
```typescript
// In src/services/socket.ts
await socketService.connect('https://your-backend-url.com');
```

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN npm install -g http-server
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["http-server", "dist"]
```

Build and run:
```bash
docker build -t crypto-dashboard-frontend .
docker run -p 3000:3000 crypto-dashboard-frontend
```

## 📝 License

MIT

---

**Need Help?** Check the main [README.md](../README.md) for complete documentation and troubleshooting.
