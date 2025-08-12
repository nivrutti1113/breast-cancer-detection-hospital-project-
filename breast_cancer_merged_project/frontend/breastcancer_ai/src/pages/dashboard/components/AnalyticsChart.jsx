import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const AnalyticsChart = ({ type = 'bar', title, data = [], height = 300 }) => {
  const mockBarData = data?.length > 0 ? data : [
    { name: 'Mon', predictions: 24, accuracy: 98.2 },
    { name: 'Tue', predictions: 31, accuracy: 97.8 },
    { name: 'Wed', predictions: 28, accuracy: 98.5 },
    { name: 'Thu', predictions: 35, accuracy: 98.1 },
    { name: 'Fri', predictions: 42, accuracy: 98.7 },
    { name: 'Sat', predictions: 18, accuracy: 97.9 },
    { name: 'Sun', predictions: 15, accuracy: 98.3 }
  ];

  const mockLineData = data?.length > 0 ? data : [
    { name: 'Week 1', accuracy: 97.2, confidence: 94.1 },
    { name: 'Week 2', accuracy: 97.8, confidence: 95.3 },
    { name: 'Week 3', accuracy: 98.1, confidence: 96.2 },
    { name: 'Week 4', accuracy: 98.5, confidence: 96.8 }
  ];

  const chartData = type === 'line' ? mockLineData : mockBarData;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 medical-shadow">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry?.color }}>
              {entry?.name}: {entry?.value}{entry?.name?.includes('accuracy') || entry?.name?.includes('confidence') ? '%' : ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 medical-shadow">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
          {title || (type === 'line' ? 'Accuracy Trends' : 'Daily Predictions')}
        </h3>
        <p className="text-sm text-muted-foreground">
          {type === 'line' ? 'AI model performance over time' : 'Mammogram analyses processed this week'}
        </p>
      </div>

      <div className="w-full" style={{ height }} aria-label={title || 'Analytics Chart'}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'line' ? (
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="accuracy" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                name="Accuracy"
              />
              <Line 
                type="monotone" 
                dataKey="confidence" 
                stroke="hsl(var(--accent))" 
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--accent))', strokeWidth: 2, r: 3 }}
                name="Confidence"
              />
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="predictions" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]}
                name="Predictions"
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnalyticsChart;