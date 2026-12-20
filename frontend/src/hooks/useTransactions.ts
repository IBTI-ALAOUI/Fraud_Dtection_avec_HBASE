import { useState, useEffect, useCallback, useRef } from 'react';
import { getTransactions } from '../api/transactionApi';
import type { Transaction, TransactionFilter } from '../types/transaction';
import type { ApiError } from '../types/api';

const DEFAULT_FILTER: TransactionFilter = {
  size: 25,
  sortBy: 'transactionAmt',
  sortDir: 'desc',
};

/**
 * HBase ne sait pas sauter à la page N : chaque page donne le curseur de la suivante.
 * On garde les curseurs des pages déjà vues pour pouvoir revenir en arrière.
 */
interface Query {
  filter: TransactionFilter;
  page: number;
  cursors: (string | undefined)[]; // cursors[n] ouvre la page n ; la page 0 n'en a pas
}

const FIRST_PAGE = { page: 0, cursors: [undefined] };

interface UseTransactionsReturn {
  transactions: Transaction[];
  /** null si inconnu : HBase ne compte pas les lignes d'un filtre par montant */
  total: number | null;
  page: number;
  hasNext: boolean;
  loading: boolean;
  error: ApiError | null;
  filter: TransactionFilter;
  setFilter: (f: Partial<TransactionFilter>) => void;
  resetFilters: () => void;
  goToPage: (page: number) => void;
  retry: () => void;
}

export function useTransactions(): UseTransactionsReturn {
  const [query, setQuery] = useState<Query>({ filter: DEFAULT_FILTER, ...FIRST_PAGE });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState<number | null>(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const lastRequest = useRef(0);

  const fetchTransactions = useCallback(async ({ filter, page, cursors }: Query) => {
    const request = ++lastRequest.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getTransactions({ ...filter, page, cursor: cursors[page] });
      if (request !== lastRequest.current) return; // une requête plus récente est partie
      setTransactions(result.content);
      setTotal(result.totalElements < 0 ? null : result.totalElements);
      setNextCursor(result.nextCursor);
      // Les données de démonstration sont paginées par numéro, sans curseur
      setHasNext(result.demoMode ? page + 1 < result.totalPages : result.nextCursor !== null);
    } catch (err) {
      if (request !== lastRequest.current) return;
      setError(err as ApiError);
      setTransactions([]);
      setTotal(0);
      setHasNext(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchTransactions(query);
  }, [query, fetchTransactions]);

  const setFilter = useCallback((partial: Partial<TransactionFilter>) => {
    setQuery((prev) => ({ filter: { ...prev.filter, ...partial }, ...FIRST_PAGE }));
  }, []);

  const resetFilters = useCallback(() => {
    setQuery({ filter: DEFAULT_FILTER, ...FIRST_PAGE });
  }, []);

  const goToPage = useCallback((page: number) => {
    setQuery((prev) => {
      const cursors = [...prev.cursors];
      if (page === prev.page + 1) cursors[page] = nextCursor ?? undefined;
      return { ...prev, page, cursors };
    });
  }, [nextCursor]);

  const retry = useCallback(() => setQuery((prev) => ({ ...prev })), []);

  return {
    transactions, total, page: query.page, hasNext, loading, error,
    filter: query.filter, setFilter, resetFilters, goToPage, retry,
  };
}
