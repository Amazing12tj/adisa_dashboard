// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Your interfaces remain the same
export interface Metric {
  id: string;
  metric_name: string;
  value: number;
  change_percent: number;
  timestamp: string;
}

export interface TimeSeriesData {
  id: string;
  category: string;
  date: string;
  value: number;
}

export interface CategoryDistribution {
  id: string;
  category: string;
  value: number;
  percentage: number;
}

export interface PerformanceData {
  id: string;
  metric: string;
  score: number;
}