import { Injectable, Logger } from '@nestjs/common';
import WebSocket from 'ws';
import { BehaviorSubject, Observable } from 'rxjs';
import { PriceUpdate, RateHistory, ExchangeRate } from './exchange-rate.types';

@Injectable()
export class FinnhubService {
  private logger = new Logger(FinnhubService.name);
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private apiKey: string;
  private readonly FINNHUB_WS_URL = 'wss://ws.finnhub.io?token=';
  private rateHistory: Map<string, RateHistory> = new Map();
  private priceUpdates$ = new BehaviorSubject<ExchangeRate | null>(null);
  private connectionStatus$ = new BehaviorSubject<'connecting' | 'connected' | 'disconnected'>('disconnected');

  // Symbols to subscribe to
  private readonly SYMBOLS = ['ETHUSDC', 'ETHUSD', 'ETHBTC'];

  constructor() {
    this.apiKey = process.env.FINNHUB_API_KEY || '';
    this.initializeHistory();
  }

  private initializeHistory(): void {
    for (const symbol of this.SYMBOLS) {
      this.rateHistory.set(symbol, {
        symbol,
        prices: [],
        timestamps: [],
        hourlyAverage: 0,
      });
    }
  }

  connect(): void {
    if (this.ws) {
      return;
    }

    this.connectionStatus$.next('connecting');
    this.logger.log('Connecting to Finnhub WebSocket...');

    try {
      this.ws = new WebSocket(`${this.FINNHUB_WS_URL}${this.apiKey}`);

      this.ws.onopen = () => {
        this.logger.log('Connected to Finnhub WebSocket');
        this.connectionStatus$.next('connected');
        this.reconnectAttempts = 0;
        this.subscribe();
      };

      this.ws.onmessage = (event: WebSocket.MessageEvent) => {
        this.handleMessage(event.data as string);
      };

      this.ws.onerror = (error: WebSocket.ErrorEvent) => {
        this.logger.error('WebSocket error:', error.message);
        this.connectionStatus$.next('disconnected');
      };

      this.ws.onclose = () => {
        this.logger.warn('Disconnected from Finnhub WebSocket');
        this.connectionStatus$.next('disconnected');
        this.ws = null;
        this.attemptReconnect();
      };
    } catch (error) {
      this.logger.error('Failed to create WebSocket connection:', error);
      this.connectionStatus$.next('disconnected');
      this.attemptReconnect();
    }
  }

  private subscribe(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return;
    }

    for (const symbol of this.SYMBOLS) {
      this.ws.send(JSON.stringify({ type: 'subscribe', symbol }));
      this.logger.debug(`Subscribed to ${symbol}`);
    }
  }

  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data);

      if (message.type === 'trade' && message.data) {
        for (const trade of message.data) {
          const symbol = trade.s;
          if (this.SYMBOLS.includes(symbol)) {
            const priceUpdate: PriceUpdate = {
              symbol,
              price: trade.p,
              bid: trade.bp,
              ask: trade.ap,
              timestamp: trade.t,
            };

            this.updateHistory(priceUpdate);
            this.broadcastUpdate(symbol);
          }
        }
      }
    } catch (error) {
      this.logger.warn('Failed to parse message:', error);
    }
  }

  private updateHistory(priceUpdate: PriceUpdate): void {
    const history = this.rateHistory.get(priceUpdate.symbol);
    if (!history) {
      return;
    }

    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;

    // Add new price
    history.prices.push(priceUpdate.price);
    history.timestamps.push(priceUpdate.timestamp);

    // Remove prices older than 1 hour
    const validIndices = history.timestamps.filter((ts) => ts > oneHourAgo);
    const currentLength = history.prices.length;
    const newLength = validIndices.length;

    if (newLength < currentLength) {
      history.prices = history.prices.slice(-newLength);
      history.timestamps = history.timestamps.slice(-newLength);
    }

    // Calculate hourly average
    history.hourlyAverage =
      history.prices.length > 0
        ? history.prices.reduce((a, b) => a + b, 0) / history.prices.length
        : 0;
  }

  private broadcastUpdate(symbol: string): void {
    const history = this.rateHistory.get(symbol);
    if (history && history.prices.length > 0) {
      const exchangeRate: ExchangeRate = {
        symbol,
        price: history.prices[history.prices.length - 1],
        timestamp: history.timestamps[history.timestamps.length - 1],
        hourlyAverage: history.hourlyAverage,
      };

      this.priceUpdates$.next(exchangeRate);
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * this.reconnectAttempts;
      this.logger.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

      setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      this.logger.error('Max reconnection attempts reached');
      this.connectionStatus$.next('disconnected');
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connectionStatus$.next('disconnected');
  }

  getPriceUpdates(): Observable<ExchangeRate | null> {
    return this.priceUpdates$.asObservable();
  }

  getConnectionStatus(): Observable<'connecting' | 'connected' | 'disconnected'> {
    return this.connectionStatus$.asObservable();
  }

  getCurrentRates(): ExchangeRate[] {
    const rates: ExchangeRate[] = [];

    for (const symbol of this.SYMBOLS) {
      const history = this.rateHistory.get(symbol);
      if (history && history.prices.length > 0) {
        rates.push({
          symbol,
          price: history.prices[history.prices.length - 1],
          timestamp: history.timestamps[history.timestamps.length - 1],
          hourlyAverage: history.hourlyAverage,
        });
      }
    }

    return rates;
  }
}
