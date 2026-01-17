'use client';

import { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  format?: 'number' | 'currency' | 'text';
  prefix?: string;
  suffix?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  change,
  changeType = 'neutral',
  format = 'number',
  prefix = '',
  suffix = '',
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: true });
  const numericValue = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.-]/g, '')) || 0;

  useEffect(() => {
    if (inView && format !== 'text') {
      const duration = 1000;
      const steps = 60;
      const stepValue = numericValue / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += stepValue;
        if (current >= numericValue) {
          setDisplayValue(numericValue);
          clearInterval(timer);
        } else {
          setDisplayValue(current);
        }
      }, duration / steps);

      return () => clearInterval(timer);
    } else if (format === 'text') {
      setDisplayValue(numericValue);
    }
  }, [inView, numericValue, format]);

  const formatValue = () => {
    if (format === 'text') return value;
    if (format === 'currency') {
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(displayValue);
    }
    return Math.round(displayValue).toLocaleString('tr-TR');
  };

  const changeColor =
    changeType === 'positive'
      ? 'text-green-600 bg-green-50'
      : changeType === 'negative'
      ? 'text-red-600 bg-red-50'
      : 'text-gray-600 bg-gray-50';

  return (
    <div ref={ref} className="sap-card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {prefix}
            {formatValue()}
            {suffix}
          </p>
          {change && (
            <span
              className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${changeColor}`}
            >
              {change}
            </span>
          )}
        </div>
        <div className="p-3 bg-blue-50 rounded-lg">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
      </div>
    </div>
  );
}
