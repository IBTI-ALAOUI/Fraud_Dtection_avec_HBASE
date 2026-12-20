import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Button, Card, Grid, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { getTransactionById } from '../api/transactionApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusChip from '../components/common/StatusChip';
import ErrorAlert from '../components/common/ErrorAlert';
import { formatAmount, formatNumber } from '../utils/formatters';
import { labelOf } from '../utils/labels';
import type { TransactionDetail as TxDetail } from '../types/transaction';
import type { ApiError } from '../types/api';

const InfoCard: React.FC<{ title: string; rows: [string, React.ReactNode][] }> = ({ title, rows }) => (
  <Card sx={{ p: 3, height: '100%' }}>
    <Typography component="h2" variant="h6" sx={{ pb: 1.5, mb: 1, borderBottom: 1, borderColor: 'divider' }}>{title}</Typography>
    <Box component="dl" sx={{ m: 0 }}>
      {rows.map(([label, value]) => (
        <Box key={label} sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 1.75,
          '&:not(:last-of-type)': { borderBottom: 1, borderColor: 'divider' },
        }}>
          <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0, fontWeight: 600 }}>{value ?? '—'}</Typography>
        </Box>
      ))}
    </Box>
  </Card>
);

const TransactionDetail: React.FC = () => {
  const { transactionId } = useParams<{ transactionId: string }>();
  const navigate = useNavigate();
  const [tx, setTx] = useState<TxDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (!transactionId) return;
    setLoading(true);
    setError(null);
    getTransactionById(transactionId)
      .then(setTx)
      .catch((err: ApiError) => setError(err))
      .finally(() => setLoading(false));
  }, [transactionId]);

  if (loading) return <LoadingSpinner minHeight="60vh" />;
  if (error) return <ErrorAlert error={error} onRetry={() => navigate('/transactions')} />;
  if (!tx) return null;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/transactions')}
        sx={{ mb: 3 }} variant="outlined">
        Retour aux transactions
      </Button>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <InfoCard title="Informations générales" rows={[
            ['ID', tx.transactionId],
            ['Montant', <Box component="span" sx={{ fontSize: '1.4rem' }}>{formatAmount(tx.transactionAmt)}</Box>],
            ['Tranche', labelOf(tx.transactionAmountBin)],
            ['Déviation du montant habituel', `${formatNumber(tx.avgAmountDeviationSigma)} σ`],
            ['Statut', <StatusChip isFraud={tx.isFraud} />],
          ]} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <InfoCard title="Informations client" rows={[
            ['ID client', tx.customerId],
            ['Segment', labelOf(tx.segment)],
            ['Type de client', labelOf(tx.customerType)],
          ]} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default TransactionDetail;
