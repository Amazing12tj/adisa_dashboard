import { TrendingUp, TrendingDown } from 'lucide-react';
import type { Metric } from '../lib/supabase';

interface MetricCardProps {
  metric: Metric;
}

export default function MetricCard({ metric }: MetricCardProps) {
  const isPositive = metric.change_percent >= 0;
  const formattedValue = formatValue(metric.metric_name, metric.value);

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{metric.metric_name}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">{formattedValue}</p>
          <div className="flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span
              className={`text-sm font-semibold ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {Math.abs(metric.change_percent)}%
            </span>
            <span className="text-sm text-gray-500 ml-1">vs last period</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatValue(metricName: string, value: number): string {
  if (metricName.toLowerCase().includes('revenue') || metricName.toLowerCase().includes('order')) {
    return `$${value.toLocaleString()}`;
  }
  if (metricName.toLowerCase().includes('rate')) {
    return `${value.toFixed(2)}%`;
  }
  return value.toLocaleString();
}
