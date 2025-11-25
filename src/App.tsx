import { Activity, RefreshCw } from 'lucide-react';
import { useDashboardData } from './hooks/useDashboardData';
import MetricCard from './components/MetricCard';
import ChartCard from './components/ChartCard';
import LineChart from './components/LineChart';
import DonutChart from './components/DonutChart';
import BarChart from './components/BarChart';
import Legend from './components/Legend';

function App() {
  const { metrics, timeSeriesData, categoryData, performanceData, loading, error, refetch } =
    useDashboardData();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md">
          <div className="text-red-600 text-center">
            <p className="text-lg font-semibold mb-2">Error loading data</p>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <button
              onClick={refetch}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const revenueData = timeSeriesData.filter(d => d.category === 'Revenue');
  const usersData = timeSeriesData.filter(d => d.category === 'Users');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600 rounded-xl">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">ADISA Dashboard</h1>
                <p className="text-gray-600 mt-1">Real-time analytics and insights</p>
              </div>
            </div>
            <button
              onClick={refetch}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 text-gray-700 font-medium border border-gray-200"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map(metric => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <ChartCard title="Revenue Trend" className="col-span-1">
            <LineChart data={revenueData} width={550} height={300} />
          </ChartCard>

          <ChartCard title="User Growth" className="col-span-1">
            <LineChart data={usersData} width={550} height={300} />
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Sales by Category">
            <div>
              <DonutChart data={categoryData} width={320} height={320} />
              <Legend data={categoryData} />
            </div>
          </ChartCard>

          <ChartCard title="Performance Metrics">
            <BarChart data={performanceData} width={520} height={320} />
          </ChartCard>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Data updates in real-time via Supabase Realtime</p>
        </div>
      </div>
    </div>
  );
}

export default App;
