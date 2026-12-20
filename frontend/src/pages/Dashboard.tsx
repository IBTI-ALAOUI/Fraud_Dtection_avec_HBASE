import React, { useCallback } from 'react';
import {
  Grid, Card, Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Skeleton,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLongOutlined';
import WalletIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import PaymentsIcon from '@mui/icons-material/PaymentsOutlined';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { getTransactions } from '../api/transactionApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import DemoModeBanner from '../components/common/DemoModeBanner';
import KpiCard from '../components/common/KpiCard';
import StatusChip from '../components/common/StatusChip';
import RateBars from '../components/charts/RateBars';
import TransactionTrendChart from '../components/charts/TransactionTrendChart';
import FraudDistributionChart from '../components/charts/FraudDistributionChart';
import { formatAmount, formatAmountCompact, formatNumber, formatPercent } from '../utils/formatters';
import { labelOf } from '../utils/labels';
import type { Transaction } from '../types/transaction';

const Panel: React.FC<{ title: string; ready?: boolean; children: React.ReactNode }> =
  ({ title, ready = true, children }) => (
    <Card sx={{ p: 3, height: '100%' }}>
      <Typography component="h2" variant="h6" sx={{ mb: 3 }}>{title}</Typography>
      {ready ? children : <Skeleton variant="rectangular" height={200} />}
    </Card>
  );

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data, loading, error, refresh } = useDashboard();
  const [topTx, setTopTx] = React.useState<Transaction[]>([]);
  const [topLoading, setTopLoading] = React.useState(true);

  const fetchTop = useCallback(async () => {
    try {
      const result = await getTransactions({ page: 0, size: 5, sortBy: 'transactionAmt', sortDir: 'desc' });
      setTopTx(result.content);
    } catch {
      // silently ignore
    } finally {
      setTopLoading(false);
    }
  }, []);

  React.useEffect(() => { void fetchTop(); }, [fetchTop]);
  useAutoRefresh(refresh, 30_000, true);

  if (loading && !data.summary) return <LoadingSpinner minHeight="60vh" />;
  if (error && !data.summary) return <ErrorAlert error={error} onRetry={refresh} />;
  if (!data.summary) return null;

  const { summary } = data;
  const kpis = [
    { title: 'Taux de fraude', value: formatPercent(summary.fraudRate), tone: 'fraud' as const, share: summary.fraudRate },
    { title: 'Transactions', value: formatNumber(summary.totalTransactions), icon: <ReceiptLongIcon fontSize="small" />, caption: 'Volume total analysé' },
    { title: 'Fraudes', value: formatNumber(summary.fraudCount), tone: 'fraud' as const, caption: 'Transactions frauduleuses' },
    { title: 'Légitimes', value: formatNumber(summary.legitimateCount), tone: 'legitimate' as const, caption: 'Transactions légitimes' },
    { title: 'Montant total', value: formatAmountCompact(summary.totalAmount), icon: <WalletIcon fontSize="small" />, caption: 'Cumul des transactions' },
    {
      title: 'Montant moyen',
      value: summary.totalTransactions > 0 ? formatAmount(summary.totalAmount / summary.totalTransactions) : '—',
      icon: <PaymentsIcon fontSize="small" />,
      caption: 'Par transaction',
    },
  ];
  const rateRow = (label: string, s: { fraudRate: number; fraudCount: number; totalCount: number }) => ({
    label, rate: s.fraudRate, title: `${formatNumber(s.fraudCount)} fraudes sur ${formatNumber(s.totalCount)} transactions`,
  });

  return (
    <Box>
      {summary.demoMode && <DemoModeBanner />}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {kpis.map(kpi => (
          <Grid key={kpi.title} size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard {...kpi} /></Grid>
        ))}
      </Grid>

      <Grid container spacing={{ xs: 2, lg: 3 }}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Panel title="Taux de fraude par moment de la journée" ready={data.trends.length > 0}>
            <TransactionTrendChart data={data.trends} />
          </Panel>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Panel title="Répartition fraude / légitime">
            <FraudDistributionChart {...summary} />
          </Panel>
        </Grid>

        {/* Même échelle dans les deux cartes : une barre pleine vaut 100 % */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Panel title="Taux de fraude par montant" ready={data.amountBinStats.length > 0}>
            <RateBars highlightFrom={10} rows={data.amountBinStats.map(b => rateRow(labelOf(b.bin), b))} />
          </Panel>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Panel title="Taux de fraude par type de client" ready={data.segmentStats.length > 0}>
            <RateBars highlightFrom={10} rows={[...data.segmentStats]
              .sort((a, b) => b.fraudRate - a.fraudRate).map(s => rateRow(labelOf(s.segment), s))} />
          </Panel>
        </Grid>

        <Grid size={12}>
          <Card>
            <Typography component="h2" variant="h6" sx={{ px: 3, py: 2 }}>Transactions aux montants les plus élevés</Typography>
            <TableContainer>
              <Table sx={{ '& td:first-of-type, & th:first-of-type': { pl: 3 }, '& td:last-child, & th:last-child': { pr: 3 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell align="right">Montant</TableCell>
                    <TableCell sx={{ pl: { md: 6 } }}>Client</TableCell>
                    <TableCell align="right">Statut</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topLoading && <TableRow><TableCell colSpan={4}><Skeleton height={160} /></TableCell></TableRow>}
                  {topTx.map(tx => (
                    <TableRow key={tx.transactionId} hover sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/transactions/${tx.transactionId}`)}>
                      <TableCell>{tx.transactionId}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatAmount(tx.transactionAmt)}</TableCell>
                      <TableCell sx={{ pl: { md: 6 }, color: 'text.secondary' }}>{labelOf(tx.segment)}</TableCell>
                      <TableCell align="right"><StatusChip isFraud={tx.isFraud} /></TableCell>
                    </TableRow>
                  ))}
                  {!topLoading && topTx.length === 0 && (
                    <TableRow><TableCell colSpan={4} align="center">Aucune transaction</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
