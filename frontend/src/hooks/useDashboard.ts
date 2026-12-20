import { useState, useEffect, useCallback } from 'react';
import {
  getDashboardSummary, getTransactionTrends,
  getSegmentStats, getAmountBinStats,
} from '../api/dashboardApi';
import type { DashboardSummary, TrendData, SegmentStats, AmountBinStats } from '../types/dashboard';
import type { ApiError } from '../types/api';

interface DashboardData {
  summary: DashboardSummary | null;
  trends: TrendData[];
  segmentStats: SegmentStats[];
  amountBinStats: AmountBinStats[];
}

interface UseDashboardReturn {
  data: DashboardData;
  loading: boolean;
  error: ApiError | null;
  refresh: () => void;
}

export function useDashboard(): UseDashboardReturn {
  const [data, setData] = useState<DashboardData>({
    summary: null,
    trends: [],
    segmentStats: [],
    amountBinStats: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    // 1. Summary en priorité (rapide)
    try {
      const summary = await getDashboardSummary();
      setData(prev => ({ ...prev, summary }));
    } catch (err) {
      setError(err as ApiError);
      setLoading(false);
      return;
    } finally {
      setLoading(false);
    }

    // 2. Stats secondaires en arrière-plan (peuvent être lentes)
    void getTransactionTrends('daily')
      .then(trends => setData(prev => ({ ...prev, trends })))
      .catch(() => { });

    void getSegmentStats()
      .then(segmentStats => setData(prev => ({ ...prev, segmentStats })))
      .catch(() => { });

    void getAmountBinStats()
      .then(amountBinStats => setData(prev => ({ ...prev, amountBinStats })))
      .catch(() => { });

  }, []);

  useEffect(() => { void fetchAll(); }, [fetchAll]);

  return { data, loading, error, refresh: fetchAll };
}
