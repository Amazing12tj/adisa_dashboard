import type { CategoryDistribution } from '../lib/supabase';

interface LegendProps {
  data: CategoryDistribution[];
}

const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Legend({ data }: LegendProps) {
  return (
    <div className="flex flex-wrap gap-4 justify-center mt-4">
      {data.map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: colors[index % colors.length] }}
          />
          <span className="text-sm text-gray-700 font-medium">{item.category}</span>
          <span className="text-sm text-gray-500">
            (${item.value.toLocaleString()})
          </span>
        </div>
      ))}
    </div>
  );
}
