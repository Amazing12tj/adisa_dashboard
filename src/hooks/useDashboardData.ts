import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type {
  Metric,
  TimeSeriesData,
  CategoryDistribution,
  PerformanceData,
} from '../lib/supabase';

export function useDashboardData() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryDistribution[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
    setupRealtimeSubscriptions();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);

      // ✅ USE THE CORRECT TABLE NAMES THAT MATCH YOUR SQL
      const [metricsRes, timeSeriesRes, categoryRes, performanceRes] = await Promise.all([
        supabase.from('metrics').select('*').order('metric_name'),
        supabase.from('time_series_data').select('*').order('date'), // ✅ Changed to 'time_series_data'
        supabase.from('category_distribution').select('*').order('value', { ascending: false }), // ✅ Changed to 'category_distribution'
        supabase.from('performance_data').select('*').order('metric'), // ✅ Changed to 'performance_data'
      ]);

      if (metricsRes.error) throw metricsRes.error;
      if (timeSeriesRes.error) throw timeSeriesRes.error;
      if (categoryRes.error) throw categoryRes.error;
      if (performanceRes.error) throw performanceRes.error;

      setMetrics(metricsRes.data || []);
      setTimeSeriesData(timeSeriesRes.data || []);
      setCategoryData(categoryRes.data || []);
      setPerformanceData(performanceRes.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }

  function setupRealtimeSubscriptions() {
    // For development with real Supabase, realtime should work
    const metricsSubscription = supabase
      .channel('metrics-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'metrics' },
        () => {
          (async () => {
            const { data } = await supabase.from('metrics').select('*').order('metric_name');
            if (data) setMetrics(data);
          })();
        }
      )
      .subscribe();

    const timeSeriesSubscription = supabase
      .channel('timeseries-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'time_series_data' }, // ✅ Updated table name
        () => {
          (async () => {
            const { data } = await supabase.from('time_series_data').select('*').order('date'); // ✅ Updated table name
            if (data) setTimeSeriesData(data);
          })();
        }
      )
      .subscribe();

    const categorySubscription = supabase
      .channel('category-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'category_distribution' }, // ✅ Updated table name
        () => {
          (async () => {
            const { data } = await supabase
              .from('category_distribution') // ✅ Updated table name
              .select('*')
              .order('value', { ascending: false });
            if (data) setCategoryData(data);
          })();
        }
      )
      .subscribe();

    const performanceSubscription = supabase
      .channel('performance-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'performance_data' }, // ✅ Updated table name
        () => {
          (async () => {
            const { data } = await supabase.from('performance_data').select('*').order('metric'); // ✅ Updated table name
            if (data) setPerformanceData(data);
          })();
        }
      )
      .subscribe();

    return () => {
      metricsSubscription.unsubscribe();
      timeSeriesSubscription.unsubscribe();
      categorySubscription.unsubscribe();
      performanceSubscription.unsubscribe();
    };
  }

  return {
    metrics,
    timeSeriesData,
    categoryData,
    performanceData,
    loading,
    error,
    refetch: fetchData,
  };
}