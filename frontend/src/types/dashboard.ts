export interface DashboardSummary {
  totalTransactions: number;
  fraudCount: number;
  legitimateCount: number;
  fraudRate: number;
  totalAmount: number;
  demoMode?: boolean;
}

export interface TrendData {
  label: string;
  count: number;
  fraudCount?: number;
}

export interface FraudDistribution {
  fraudCount: number;
  legitimateCount: number;
  unknownCount: number;
  fraudRate: number;
  demoMode?: boolean;
}

export interface AmountBucket {
  label: string;
  count: number;
  minAmount: number;
  maxAmount: number;
}

/** Stats par segment client */
export interface SegmentStats {
  segment: string;
  totalCount: number;
  fraudCount: number;
  fraudRate: number;
}

/** Stats par tranche de montant */
export interface AmountBinStats {
  bin: string;
  totalCount: number;
  fraudCount: number;
  fraudRate: number;
}

/** Feature importance retournée par le ML service */
export interface FeatureImportance {
  feature: string;
  importance: number;
  value?: number;
}
