import { Injectable, Logger } from '@nestjs/common';
import { Response } from 'express';
import { FinnhubService } from './finnhub.service';
import { ExchangeRate } from './exchange-rate.types';

@Injectable()
export class ExchangeRateService {
  private logger = new Logger(ExchangeRateService.name);
  private clients: Set<Response> = new Set();
  private priceUpdateSubscription: any;
  private connectionStatusSubscription: any;

  constructor(private finnhubService: FinnhubService) {
    this.initializeFinnhub();
  }

  private initializeFinnhub(): void {
    // Start Finnhub connection
    this.finnhubService.connect();

    // Subscribe to price updates
    this.priceUpdateSubscription = this.finnhubService.getPriceUpdates().subscribe((rate: ExchangeRate | null) => {
      if (rate) {
        this.broadcast('price-update', rate);
      }
    });

    // Subscribe to connection status
    this.connectionStatusSubscription = this.finnhubService.getConnectionStatus().subscribe((status) => {
      this.broadcast('connection-status', { status });
      this.logger.log(`Finnhub connection status: ${status}`);
    });
  }

  addClient(res: Response): void {
    this.logger.log(`Client connected. Total clients: ${this.clients.size + 1}`);
    
    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:3000');
    res.setHeader('X-Accel-Buffering', 'no');

    this.clients.add(res);

    // Send current rates immediately
    const currentRates = this.finnhubService.getCurrentRates();
    this.sendEvent(res, 'current-rates', currentRates);

    // Handle client disconnect
    res.on('close', () => {
      this.removeClient(res);
    });

    res.on('error', () => {
      this.removeClient(res);
    });
  }

  private removeClient(res: Response): void {
    this.clients.delete(res);
    this.logger.log(`Client disconnected. Total clients: ${this.clients.size}`);
  }

  private broadcast(eventType: string, data: any): void {
    const event = this.formatEvent(eventType, data);
    const disconnectedClients: Response[] = [];

    for (const client of this.clients) {
      if (!client.write(event)) {
        // If write fails, mark for removal
        disconnectedClients.push(client);
      }
    }

    // Clean up disconnected clients
    disconnectedClients.forEach((client) => this.removeClient(client));
  }

  private sendEvent(res: Response, eventType: string, data: any): void {
    const event = this.formatEvent(eventType, data);
    res.write(event);
  }

  private formatEvent(eventType: string, data: any): string {
    const jsonData = JSON.stringify(data);
    return `event: ${eventType}\ndata: ${jsonData}\n\n`;
  }

  getCurrentRates(): ExchangeRate[] {
    return this.finnhubService.getCurrentRates();
  }

  getClientCount(): number {
    return this.clients.size;
  }

  onModuleDestroy(): void {
    if (this.priceUpdateSubscription) {
      this.priceUpdateSubscription.unsubscribe();
    }
    if (this.connectionStatusSubscription) {
      this.connectionStatusSubscription.unsubscribe();
    }
    this.finnhubService.disconnect();
    this.clients.clear();
  }
}
