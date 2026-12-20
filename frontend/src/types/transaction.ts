export interface Transaction {
  id: string;
  transactionId: string;
  customerId: string;
  segment: string;
  customerType: string;
  isFraud: number | null;
  transactionAmt: number;
  transactionAmountBin: string;
  avgAmountDeviationSigma: number;
  demoMode: boolean;
}

export interface TransactionDetail extends Transaction { }

export interface TransactionFilter {
  transactionId?: string;
  minAmount?: number;
  maxAmount?: number;
  isFraud?: string;
  page?: number;
  size?: number;
  cursor?: string;
  sortBy?: 'transactionAmt';
  sortDir?: 'asc' | 'desc';
}
