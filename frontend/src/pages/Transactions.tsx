import React, { useState } from 'react';
import {
  Box, Button, Card, Grid, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TableSortLabel, Typography,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterListOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAltOutlined';
import FileDownloadIcon from '@mui/icons-material/FileDownloadOutlined';
import { useNavigate } from 'react-router-dom';
import { useTransactions } from '../hooks/useTransactions';
import { exportCsv } from '../api/transactionApi';
import ErrorAlert from '../components/common/ErrorAlert';
import EmptyState from '../components/common/EmptyState';
import { InputField, RowsPerPage, SelectField } from '../components/common/Fields';
import Pager from '../components/common/Pager';
import StatusChip from '../components/common/StatusChip';
import { formatAmount, formatNumber } from '../utils/formatters';
import { labelOf } from '../utils/labels';
import { FRAUD_FILTER_OPTIONS, PAGE_SIZE_OPTIONS } from '../utils/constants';
import type { ApiError } from '../types/api';

const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const {
    transactions, total, page, hasNext, loading, error,
    filter, setFilter, resetFilters, goToPage, retry,
  } = useTransactions();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<ApiError | null>(null);

  const [localFilter, setLocalFilter] = useState({
    transactionId: '',
    minAmount: '',
    maxAmount: '',
    isFraud: '',
  });

  const handleSearch = () => {
    // undefined efface le filtre quand le champ a été vidé
    setFilter({
      transactionId: localFilter.transactionId.trim() || undefined,
      minAmount: localFilter.minAmount ? Number(localFilter.minAmount) : undefined,
      maxAmount: localFilter.maxAmount ? Number(localFilter.maxAmount) : undefined,
      isFraud: localFilter.isFraud,
    });
  };

  const handleReset = () => {
    setLocalFilter({ transactionId: '', minAmount: '', maxAmount: '', isFraud: '' });
    resetFilters();
  };

  const handleExport = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const blob = await exportCsv(filter);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'transactions.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err as ApiError);
    } finally {
      setExporting(false);
    }
  };

  const size = filter.size ?? 25;
  const firstRow = transactions.length > 0 ? page * size + 1 : 0;
  const lastRow = page * size + transactions.length;
  // Sans total connu, on affiche ce qu'on a déjà vu
  const totalLabel = total !== null ? formatNumber(total)
    : hasNext ? `plus de ${formatNumber(lastRow)}` : formatNumber(lastRow);

  return (
    <Box>
      <Card component="form" sx={{ p: 3, mb: 3 }} onSubmit={e => { e.preventDefault(); handleSearch(); }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <InputField label="ID Transaction" placeholder="TXN_9_0246298" value={localFilter.transactionId}
              onChange={e => setLocalFilter(p => ({ ...p, transactionId: e.target.value }))} />
          </Grid>
          <Grid size={{ xs: 6, lg: 3 }}>
            <InputField label="Montant min" type="number" hint="$" placeholder="0" value={localFilter.minAmount}
              onChange={e => setLocalFilter(p => ({ ...p, minAmount: e.target.value }))} />
          </Grid>
          <Grid size={{ xs: 6, lg: 3 }}>
            <InputField label="Montant max" type="number" hint="$" placeholder="10000" value={localFilter.maxAmount}
              onChange={e => setLocalFilter(p => ({ ...p, maxAmount: e.target.value }))} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <SelectField label="Statut" value={localFilter.isFraud} options={FRAUD_FILTER_OPTIONS}
              onChange={isFraud => setLocalFilter(p => ({ ...p, isFraud }))} />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2, pt: 1.25, borderTop: 1, borderColor: 'divider' }}>
          <Button type="submit" variant="contained" startIcon={<FilterListIcon />}>Filtrer</Button>
          <Button variant="outlined" startIcon={<RestartAltIcon />} onClick={handleReset}>Réinitialiser</Button>
          <Button variant="outlined" startIcon={<FileDownloadIcon />} disabled={exporting} sx={{ ml: { sm: 'auto' } }}
            title="10 000 lignes maximum" onClick={() => void handleExport()}>
            {exporting ? 'Export en cours…' : 'Export CSV'}
          </Button>
        </Box>
        {exportError && <ErrorAlert error={exportError} onRetry={() => void handleExport()} />}
      </Card>

      <Card>
        {error && <ErrorAlert error={error} onRetry={retry} />}

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID Transaction</TableCell>
                <TableCell>Client</TableCell>
                <TableCell align="right">
                  {/* Seul tri possible : l'index HBase est rangé par montant */}
                  <TableSortLabel active direction={filter.sortDir}
                    onClick={() => setFilter({ sortDir: filter.sortDir === 'asc' ? 'desc' : 'asc' })}>
                    Montant
                  </TableSortLabel>
                </TableCell>
                <TableCell>Tranche</TableCell>
                <TableCell>Segment</TableCell>
                <TableCell align="right">Statut</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                [...Array(10)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(6)].map((__, j) => <TableCell key={j}><Skeleton /></TableCell>)}
                  </TableRow>
                ))
              ) : transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}><EmptyState /></TableCell>
                </TableRow>
              ) : (
                transactions.map(tx => (
                  <TableRow key={tx.transactionId} hover sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/transactions/${tx.transactionId}`)}>
                    <TableCell>{tx.transactionId}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{tx.customerId}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatAmount(tx.transactionAmt)}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{labelOf(tx.transactionAmountBin)}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{labelOf(tx.segment)}</TableCell>
                    <TableCell align="right"><StatusChip isFraud={tx.isFraud} /></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Pager page={page} hasNext={hasNext} loading={loading} onPage={goToPage}>
          <Typography variant="caption" color="text.secondary">
            {loading ? 'Chargement…' : `${formatNumber(firstRow)}–${formatNumber(lastRow)} sur ${totalLabel}`}
          </Typography>
          <RowsPerPage value={size} options={PAGE_SIZE_OPTIONS} onChange={n => setFilter({ size: n })} />
        </Pager>
      </Card>
    </Box>
  );
};

export default Transactions;
