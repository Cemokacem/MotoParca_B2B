'use client';

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface SalesChartProps {
  data: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
}

export function SalesChart({ data }: SalesChartProps) {
  const safeData = data ?? [];

  if (safeData.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        Henüz yeterli veri bulunmuyor.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={safeData}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0070F3" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#0070F3" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="date"
          tickLine={false}
          tick={{ fontSize: 11 }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <YAxis
          tickLine={false}
          tick={{ fontSize: 11 }}
          axisLine={{ stroke: '#E5E7EB' }}
          tickFormatter={(value) =>
            new Intl.NumberFormat('tr-TR', {
              notation: 'compact',
              compactDisplay: 'short',
            }).format(value)
          }
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          formatter={(value: number) => [
            new Intl.NumberFormat('tr-TR', {
              style: 'currency',
              currency: 'TRY',
            }).format(value),
            'Satış',
          ]}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#0070F3"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorRevenue)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
