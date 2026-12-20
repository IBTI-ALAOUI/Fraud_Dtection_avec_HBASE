export const API_BASE_URL: string = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) ?? 'http://localhost:8081';

export const COLORS = {
  sidebar: '#1A2035',
  accentOrange: '#FF6B35',
  blue: '#2196F3',
  background: '#F4F5F8',
  line: '#E2E4EA',
  control: '#C5C8D1',
  track: '#EEEFF3',
  fraud: '#DC2626',
  fraudText: '#991B1B',
  fraudSoft: '#FDECEA',
  legitimate: '#16A34A',
  legitimateText: '#14532D',
  legitimateSoft: '#E6F6EB',
  warning: '#B45309',
  unknown: '#8B90A0',
  white: '#FFFFFF',
  textPrimary: '#1A2035',
  textSecondary: '#545A6B',
} as const;

export const FRAUD_FILTER_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: '1', label: 'Fraude' },
  { value: '0', label: 'Légitime' },
] as const;

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
