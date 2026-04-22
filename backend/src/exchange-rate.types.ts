export interface ExchangeRate {
  symbol: string;
  price: number;
  timestamp: number;
  hourlyAverage: number;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  bid?: number;
  ask?: number;
  timestamp: number;
}

export interface RateHistory {
  symbol: string;
  prices: number[];
  timestamps: number[];
  hourlyAverage: number;
}
