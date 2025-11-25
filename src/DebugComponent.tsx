// DebugComponent.tsx
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function DebugComponent() {
  const [connectionStatus, setConnectionStatus] = useState<string>('Testing...');
  const [dataCounts, setDataCounts] = useState<any>({});

  useEffect(() => {
    const testConnection = async () => {
      try {
        // Test each table
        const [metrics, timeSeries, categories, performance] = await Promise.all([
          supabase.from('metrics').select('*', { count: 'exact' }),
          supabase.from('time_series_data').select('*', { count: 'exact' }),
          supabase.from('category_distribution').select('*', { count: 'exact' }),
          supabase.from('performance_data').select('*', { count: 'exact' }),
        ]);

        setDataCounts({
          metrics: metrics.count,
          timeSeries: timeSeries.count,
          categories: categories.count,
          performance: performance.count,
        });

        if (metrics.count > 0) {
          setConnectionStatus('✅ Connected to REAL Supabase with data');
          console.log('Real data from Supabase:', metrics.data);
        } else {
          setConnectionStatus('❌ Connected but no data found');
        }
      } catch (error) {
        setConnectionStatus('❌ Connection failed');
        console.error('Connection test failed:', error);
      }
    };

    testConnection();
  }, []);

  return (
    <div style={{ 
      background: '#f5f5f5', 
      padding: '10px', 
      margin: '10px 0', 
      border: '1px solid #ddd',
      fontSize: '14px'
    }}>
      <div><strong>Supabase Connection:</strong> {connectionStatus}</div>
      <div><strong>Data Counts:</strong> Metrics: {dataCounts.metrics}, Time Series: {dataCounts.timeSeries}, Categories: {dataCounts.categories}, Performance: {dataCounts.performance}</div>
    </div>
  );
}