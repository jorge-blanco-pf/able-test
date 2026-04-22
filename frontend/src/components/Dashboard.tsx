import React, { useState, useEffect, useRef } from 'react';
import { ExchangeRate, ConnectionStatus, PriceHistoryPoint } from '../types';
import socketService from '../services/socket';
import { RateCard } from './RateCard';
import { Chart } from './Chart';

const SYMBOLS = ['ETHUSDC', 'ETHUSD', 'ETHBTC'];

export const Dashboard: React.FC = () => {
  const [rates, setRates] = useState<Map<string, ExchangeRate>>(new Map());
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [isLoading, setIsLoading] = useState(true);
  const [priceHistory, setPriceHistory] = useState<Map<string, PriceHistoryPoint[]>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const connectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeConnection();

    return () => {
      if (connectionTimeoutRef.current) {
        clearTimeout(connectionTimeoutRef.current);
      }
      socketService.disconnect();
    };
  }, []);

  const initializeConnection = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Set a timeout for connection
      connectionTimeoutRef.current = setTimeout(() => {
        if (connectionStatus === 'connecting') {
          setError('Connection timeout - unable to reach server');
          setConnectionStatus('disconnected');
          setIsLoading(false);
        }
      }, 10000);

      await socketService.connect();

      if (connectionTimeoutRef.current) {
        clearTimeout(connectionTimeoutRef.current);
        connectionTimeoutRef.current = null;
      }

      setConnectionStatus('connected');
      setIsLoading(false);
      setupSocketListeners();
    } catch (error) {
      console.error('Failed to connect:', error);
      setError(`Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setConnectionStatus('disconnected');
      setIsLoading(false);
    }
  };

  const setupSocketListeners = () => {
    // Listen for current rates
    socketService.on('current-rates', (rates: ExchangeRate[]) => {
      const ratesMap = new Map<string, ExchangeRate>();
      rates.forEach((rate) => {
        ratesMap.set(rate.symbol, rate);
        updatePriceHistory(rate);
      });
      setRates(ratesMap);
      setError(null);
    });

    // Listen for price updates
    socketService.on('price-update', (rate: ExchangeRate) => {
      setRates((prevRates) => {
        const newRates = new Map(prevRates);
        newRates.set(rate.symbol, rate);
        return newRates;
      });
      updatePriceHistory(rate);
      setError(null);
    });

    // Listen for rates updates
    socketService.on('rates-update', (rates: ExchangeRate[]) => {
      const ratesMap = new Map<string, ExchangeRate>();
      rates.forEach((rate) => {
        ratesMap.set(rate.symbol, rate);
        updatePriceHistory(rate);
      });
      setRates(ratesMap);
      setError(null);
    });

    // Listen for connection status
    socketService.on('connection-status', (data: { status: ConnectionStatus }) => {
      setConnectionStatus(data.status);
      if (data.status === 'connected') {
        setError(null);
      }
    });

    // Listen for errors
    socketService.on('error', (error: any) => {
      console.error('Socket error:', error);
      setError(`Error: ${error?.message || 'Unknown error'}`);
    });

    // Request current rates
    socketService.subscribe(SYMBOLS);
  };

  const updatePriceHistory = (rate: ExchangeRate) => {
    setPriceHistory((prevHistory) => {
      const newHistory = new Map(prevHistory);
      const history = newHistory.get(rate.symbol) || [];

      const newPoint: PriceHistoryPoint = {
        timestamp: rate.timestamp,
        price: rate.price,
        average: rate.hourlyAverage,
      };

      // Keep only last 100 data points for performance
      const updatedHistory = [...history, newPoint].slice(-100);
      newHistory.set(rate.symbol, updatedHistory);

      return newHistory;
    });
  };

  const handleReconnect = () => {
    setError(null);
    initializeConnection();
  };

  const dashboardStyle: React.CSSProperties = {
    padding: '20px',
    backgroundColor: '#fafafa',
    minHeight: '100vh',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: '30px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '10px',
  };

  const statusStyle: React.CSSProperties = {
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '10px',
  };

  const statusIndicatorStyle: React.CSSProperties = {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor:
      connectionStatus === 'connected'
        ? '#4caf50'
        : connectionStatus === 'connecting'
          ? '#ff9800'
          : '#f44336',
  };

  const errorStyle: React.CSSProperties = {
    backgroundColor: '#ffebee',
    border: '1px solid #ef5350',
    borderRadius: '4px',
    padding: '12px',
    marginBottom: '20px',
    color: '#c62828',
  };

  const buttonStyle: React.CSSProperties = {
    marginTop: '10px',
    padding: '8px 16px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  };

  const cardsContainerStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  };

  const chartsContainerStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(600px, 1fr))',
    gap: '20px',
  };

  return (
    <div style={dashboardStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Cryptocurrency Exchange Rates</h1>
        <div style={statusStyle}>
          <div style={statusIndicatorStyle} />
          <span>
            {connectionStatus === 'connected'
              ? 'Connected'
              : connectionStatus === 'connecting'
                ? 'Connecting...'
                : 'Disconnected'}
          </span>
        </div>
      </div>

      {error && (
        <div style={errorStyle}>
          <p>{error}</p>
          <button style={buttonStyle} onClick={handleReconnect}>
            Retry Connection
          </button>
        </div>
      )}

      {isLoading && !error && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p>Loading data...</p>
        </div>
      )}

      {!isLoading && (
        <>
          <h2>Current Rates</h2>
          <div style={cardsContainerStyle}>
            {SYMBOLS.map((symbol) => (
              <RateCard
                key={symbol}
                rate={rates.get(symbol) || null}
                isLoading={false}
              />
            ))}
          </div>

          <h2 style={{ marginTop: '40px' }}>Price Charts</h2>
          <div style={chartsContainerStyle}>
            {SYMBOLS.map((symbol) => (
              <Chart
                key={symbol}
                symbol={symbol}
                data={priceHistory.get(symbol) || []}
                title={`${symbol} - 1 Hour`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
