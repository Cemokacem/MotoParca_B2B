'use client';

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface TopProductsChartProps {
  data: Array<{
    name: string;
    quantity: number;
    revenue: number;
  }>;
}

export function TopProductsChart({ data }: TopProductsChartProps) {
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
      <BarChart data={safeData} layout="vertical">
        <XAxis
          type="number"
          tickLine={false}
          tick={{ fontSize: 11 }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickLine={false}
          tick={{ fontSize: 11 }}
          axisLine={{ stroke: '#E5E7EB' }}
          width={150}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="quantity" fill="#60B5FF" radius={[0, 4, 4, 0]} name="Satış Adedi" />
      </BarChart>
    </ResponsiveContainer>
  );
}
