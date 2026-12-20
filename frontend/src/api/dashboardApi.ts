import axiosInstance from './axiosInstance';
import type { DashboardSummary, TrendData, SegmentStats, AmountBinStats } from '../types/dashboard';

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const response = await axiosInstance.get<DashboardSummary>('/api/dashboard/summary');
  return response.data;
}

export async function getTransactionTrends(period: string = 'daily'): Promise<TrendData[]> {
  const response = await axiosInstance.get<TrendData[]>('/api/dashboard/transaction-trends', {
    params: { period },
  });
  return response.data;
}

export async function getSegmentStats(): Promise<SegmentStats[]> {
  const response = await axiosInstance.get<SegmentStats[]>('/api/dashboard/segment-stats');
  return response.data;
}

export async function getAmountBinStats(): Promise<AmountBinStats[]> {
  const response = await axiosInstance.get<AmountBinStats[]>('/api/dashboard/amount-bin-stats');
  return response.data;
}
