# Backend - Real-Time Cryptocurrency Exchange Rate API

NestJS-based HTTP server that connects to Finnhub's real-time API and broadcasts cryptocurrency exchange rates to connected clients using Server-Sent Events (SSE).

## 📋 Overview

The backend service:
- Connects to Finnhub WebSocket API to receive real-time trade data
- Subscribes to specific cryptocurrency pairs (ETH/USDC, ETH/USDT, ETH/BTC)
- Calculates hourly averages for each pair
- Broadcasts updates to connected SSE clients
- Manages client connections with automatic cleanup
- Provides REST and Server-Sent Events endpoints

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Create and configure .env file
cp .env.example .env
# Edit .env and add your Finnhub API key

# Development mode (with hot reload)
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## 📁 Project Structure

```
src/
├── main.ts                    # Application entry point
├── app.module.ts              # NestJS root module
├── exchange-rate.service.ts   # SSE client management service
├── exchange-rate.controller.ts # REST and SSE endpoints
├── finnhub.service.ts         # Finnhub API integration service
└── exchange-rate.types.ts     # TypeScript interfaces and types
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Required: Your Finnhub API Key
FINNHUB_API_KEY=your_api_key_here

# Optional: Server port (default: 3001)
PORT=3001

# Optional: Node environment
NODE_ENV=development
```

Obtain a free API key from [Finnhub.io](https://finnhub.io):
1. Sign up for a free account
2. Copy API key from dashboard
3. Add to your `.env` file

## 🌐 Server-Sent Events API

### SSE Endpoint

Clients connect to the SSE stream:

```javascript
const eventSource = new EventSource('http://localhost:3001/api/rates/stream');

eventSource.addEventListener('open', () => {
  console.log('Connected to exchange rate server');
});
```

### REST Endpoints

#### `/api/rates/current`
Get current exchange rates (REST endpoint):
```bash
GET http://localhost:3001/api/rates/current
```

Response:
```json
[
  {
    "symbol": "ETHUSDC",
    "price": 3500.25,
    "timestamp": 1703001234000,
    "hourlyAverage": 3498.75
  }
]
```

#### `/api/rates/clients`
Get count of connected SSE clients:
```bash
GET http://localhost:3001/api/rates/clients
```

Response:
```json
{
  "clients": 5
}
```

### Server-Sent Events

Events sent to SSE clients:

#### `current-rates`
Sent when client connects:
```
event: current-rates
data: [{"symbol":"ETHUSDC","price":3500.25,"timestamp":1703001234000,"hourlyAverage":3498.75}]
```

#### `price-update`
Sent whenever a new trade price is received:
```
event: price-update
data: {"symbol":"ETHUSDC","price":3500.30,"timestamp":1703001235000,"hourlyAverage":3498.80}
```

#### `rates-update`
Periodic batch update of all current rates:
```
event: rates-update
data: [{"symbol":"ETHUSDC",...},{"symbol":"ETHUSD",...},{"symbol":"ETHBTC",...}]
```

#### `connection-status`
Connection status changes with Finnhub:
```
event: connection-status
data: {"status":"connected"}
```

## 📊 Subscribed Symbols

The server automatically tracks:
- **ETHUSDC**: Ethereum to USD Coin
- **ETHUSD**: Ethereum to US Dollar (USDT)
- **ETHBTC**: Ethereum to Bitcoin

## 🔄 Data Flow

```
Finnhub API
    ↓ (WebSocket trade events)
    ↓
FinnhubService
    ├─ Validates symbol
    ├─ Updates history
    └─ Calculates hourly average
    ↓
ExchangeRateService
    ├─ Broadcasts to all SSE clients
    └─ Streams events via HTTP SSE
    ↓
Connected Clients
```

## 🛠️ Core Services

### FinnhubService

Manages WebSocket connection to Finnhub API:

**Key Methods:**
- `connect()`: Establish connection to Finnhub
- `disconnect()`: Close Finnhub connection
- `getPriceUpdates()`: Observable of price updates
- `getConnectionStatus()`: Observable of connection status
- `getCurrentRates()`: Get current rates for all symbols

**Features:**
- Automatic reconnection with exponential backoff (max 5 attempts)
- Price history tracking (keeps 1 hour of data)
- Hourly average calculation
- Error handling and logging

### ExchangeRateService

Manages SSE client connections and broadcasts:

**Key Methods:**
- `addClient(res)`: Register new SSE client connection
- `getCurrentRates()`: Get current rates for all symbols
- `getClientCount()`: Get number of connected SSE clients
- `onModuleDestroy()`: Cleanup on app shutdown

**Features:**
- Maintains active SSE connections in memory
- Broadcasts price updates to all connected clients
- Automatic client cleanup on disconnect
- Proper SSE header configuration
- Error handling and logging

### ExchangeRateController

HTTP controller providing REST and SSE endpoints:

**Endpoints:**
- `GET /api/rates/stream`: SSE endpoint for real-time updates
- `GET /api/rates/current`: REST endpoint for current rates
- `GET /api/rates/clients`: REST endpoint for client count

## 📈 Performance Considerations

- **Data Retention**: Last 1 hour of prices for average calculation
- **Update Rate**: Limited by Finnhub API rate (60 requests/minute free tier)
- **Memory**: Efficient client management with automatic cleanup
- **Scalability**: SSE can handle hundreds of concurrent clients

## 🔍 Monitoring & Logging

Logs are output to console with prefixes indicating module:

```
[FinnhubService] Connected to Finnhub WebSocket
[FinnhubService] Subscribed to ETHUSDC
[ExchangeRateGateway] Client connected: abc123
[FinnhubService] Updated ETHUSDC: 3500.25 (avg: 3498.75)
```

## 🐛 Troubleshooting

### Connection Refused
- Verify backend is running on port 3001
- Check firewall settings
- Ensure Node.js is installed and working

### Finnhub Connection Fails
- Verify API key is correct
- Check Finnhub API status at status.finnhub.io
- Ensure internet connectivity
- Check rate limits haven't been exceeded

### No Data Received
- Verify symbols are correct (ETHUSDC, ETHUSD, ETHBTC)
- Check Finnhub account is active
- Review backend console logs
- Confirm subscription messages are sent

### High Memory Usage
- Normal during initial hour of operation
- Should stabilize once hourly history buffer fills
- Check for console errors

## 🧪 Testing Connection

```bash
# While server is running, test with curl:
curl -i http://localhost:3001

# Or use a WebSocket client:
npm install -g wscat
wscat -c ws://localhost:3001
```

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Socket.IO Server Documentation](https://socket.io/docs/)
- [Finnhub API Reference](https://finnhub.io/docs/api)
- [WebSocket Protocol](https://tools.ietf.org/html/rfc6455)

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Docker (Optional)

Create a `Dockerfile`:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t crypto-dashboard-backend .
docker run -p 3001:3001 -e FINNHUB_API_KEY=your_key crypto-dashboard-backend
```

## 📝 License

MIT
