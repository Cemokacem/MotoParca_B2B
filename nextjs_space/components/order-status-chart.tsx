'use client';

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { ORDER_STATUS_LABELS } from '@/lib/types';

const COLORS = ['#FBBF24', '#60A5FA', '#A78BFA', '#818CF8', '#34D399', '#F87171'];

interface OrderStatusChartProps {
  data: Array<{
    status: string;
    count: number;
  }>;
}

export function OrderStatusChart({ data }: OrderStatusChartProps) {
  const safeData = (data ?? []).map((item) => ({
    name: ORDER_STATUS_LABELS[item?.status as keyof typeof ORDER_STATUS_LABELS] ?? item?.status,
    value: item?.count ?? 0,
  }));

  if (safeData.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        Henüz yeterli veri bulunmuyor.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={safeData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
        >
          {safeData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
        <Legend
          verticalAlign="top"
          wrapperStyle={{ fontSize: 11 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
