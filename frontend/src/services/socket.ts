import { ExchangeRate } from '../types';

class EventSourceService {
  private eventSource: EventSource | null = null;
  private listeners: Map<string, Function[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  connect(url: string = 'http://localhost:3001'): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const sseUrl = `${url}/api/rates/stream`;
        console.log(`Connecting to SSE endpoint: ${sseUrl}`);

        this.eventSource = new EventSource(sseUrl);

        this.eventSource.addEventListener('open', () => {
          console.log('Connected to Server-Sent Events');
          this.reconnectAttempts = 0;
          this.emit('connected');
          resolve();
        });

        // Listen for price updates
        this.eventSource.addEventListener('price-update', (event: Event) => {
          const messageEvent = event as MessageEvent;
          try {
            const data = JSON.parse(messageEvent.data);
            this.emitEvent('price-update', data);
          } catch (error) {
            console.error('Failed to parse price-update:', error);
          }
        });

        // Listen for current rates
        this.eventSource.addEventListener('current-rates', (event: Event) => {
          const messageEvent = event as MessageEvent;
          try {
            const data = JSON.parse(messageEvent.data);
            this.emitEvent('current-rates', data);
          } catch (error) {
            console.error('Failed to parse current-rates:', error);
          }
        });

        // Listen for rates updates
        this.eventSource.addEventListener('rates-update', (event: Event) => {
          const messageEvent = event as MessageEvent;
          try {
            const data = JSON.parse(messageEvent.data);
            this.emitEvent('rates-update', data);
          } catch (error) {
            console.error('Failed to parse rates-update:', error);
          }
        });

        // Listen for connection status
        this.eventSource.addEventListener('connection-status', (event: Event) => {
          const messageEvent = event as MessageEvent;
          try {
            const data = JSON.parse(messageEvent.data);
            this.emitEvent('connection-status', data);
          } catch (error) {
            console.error('Failed to parse connection-status:', error);
          }
        });

        this.eventSource.onerror = (error: Event) => {
          console.error('EventSource error:', error);
          this.emitEvent('error', { message: 'Connection error' });
          
          if (this.eventSource?.readyState === EventSource.CLOSED) {
            this.emitEvent('disconnected');
            this.attemptReconnect(url);
          }
        };
      } catch (error) {
        console.error('Failed to create EventSource connection:', error);
        this.emitEvent('error', error);
        reject(error);
      }
    });
  }

  private attemptReconnect(url: string): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * this.reconnectAttempts;
      console.log(
        `Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`
      );

      setTimeout(() => {
        this.connect(url).catch((error) => {
          console.error('Reconnection failed:', error);
        });
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emitEvent('error', { message: 'Failed to reconnect after max attempts' });
    }
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.emitEvent('disconnected');
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)!;
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: any): void {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)!;
      callbacks.forEach((callback) => callback(data));
    }
  }

  private emitEvent(event: string, data?: any): void {
    this.emit(event, data);
  }

  subscribe(symbols: string[]): void {
    // SSE is server-initiated, so we don't need explicit subscription
    // The server automatically sends all subscribed symbols
    console.log(`Subscribed to symbols: ${symbols.join(', ')}`);
  }

  getRates(): void {
    // With SSE, rates are continuously streamed
    // This method is kept for API compatibility
    console.log('Rates are being continuously streamed');
  }

  isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }
}

export default new EventSourceService();
