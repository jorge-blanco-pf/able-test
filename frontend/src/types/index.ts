export interface ExchangeRate {
  symbol: string;
  price: number;
  timestamp: number;
  hourlyAverage: number;
}

export interface PriceHistoryPoint {
  timestamp: number;
  price: number;
  average: number;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';
