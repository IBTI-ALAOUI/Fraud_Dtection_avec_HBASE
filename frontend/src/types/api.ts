export interface ApiError {
  status: number;
  message: string;
  timestamp?: string;
}

export interface PagedResponse<T> {
  content: T[];
  /** -1 si le total est inconnu */
  totalElements: number;
  totalPages: number;
  size: number;
  page: number;
  demoMode: boolean;
  /** À renvoyer dans `cursor` pour lire la page suivante ; null sur la dernière */
  nextCursor: string | null;
}
