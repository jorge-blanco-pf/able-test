import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { PriceHistoryPoint } from '../types';

interface ChartProps {
  data: PriceHistoryPoint[];
  symbol: string;
  title?: string;
}

export const Chart: React.FC<ChartProps> = ({ data, symbol, title }) => {
  console.log('Chart data:', data);
  if (data.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
        <p>No data available yet</p>
      </div>
    );
  }

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const chartData = data.map((point) => ({
    timestamp: formatTimestamp(point.timestamp),
    price: parseFloat(point.price.toFixed(4)),
    average: parseFloat(point.average.toFixed(4)),
  }));

  return (
    <div style={{ width: '100%', height: '300px' }}>
      <h3>{title || `${symbol} Price Chart`}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" angle={-45} textAnchor="end" height={80} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#8884d8"
            dot={false}
            name="Current Price"
          />
          <Line
            type="monotone"
            dataKey="average"
            stroke="#82ca9d"
            dot={false}
            name="Hourly Average"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
