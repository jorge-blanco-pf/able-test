import React from 'react';
import { ExchangeRate } from '../types';

interface RateCardProps {
  rate: ExchangeRate | null;
  isLoading: boolean;
}

export const RateCard: React.FC<RateCardProps> = ({ rate, isLoading }) => {
  const formatPrice = (price: number) => price.toFixed(6);
  const formatTime = (timestamp: number) => new Date(timestamp).toLocaleTimeString();

  const cardStyle: React.CSSProperties = {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '16px',
    backgroundColor: '#f9f9f9',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#333',
  };

  const valueStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: '8px',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#666',
    marginTop: '12px',
  };

  if (isLoading) {
    return (
      <div style={cardStyle}>
        <div style={titleStyle}>Loading...</div>
      </div>
    );
  }

  if (!rate) {
    return (
      <div style={cardStyle}>
        <div style={titleStyle}>{rate?.symbol || 'N/A'}</div>
        <p style={{ color: '#999' }}>No data available</p>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <div style={titleStyle}>{rate.symbol}</div>
      <div style={valueStyle}>${formatPrice(rate.price)}</div>
      <div style={labelStyle}>
        <strong>Hourly Average:</strong> ${formatPrice(rate.hourlyAverage)}
      </div>
      <div style={labelStyle}>
        <strong>Last Updated:</strong> {formatTime(rate.timestamp)}
      </div>
    </div>
  );
};
