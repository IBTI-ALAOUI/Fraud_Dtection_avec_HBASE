import React, { useEffect, useState, useCallback } from 'react';
import {
    Alert, Box, Button, Card, Collapse, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
    Grid, IconButton, LinearProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/HistoryOutlined';
import PercentIcon from '@mui/icons-material/PercentOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import HistoryToggleOffIcon from '@mui/icons-material/HistoryToggleOffOutlined';
import AnalyticsIcon from '@mui/icons-material/AnalyticsOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useNavigate } from 'react-router-dom';
import KpiCard from '../components/common/KpiCard';
import Pager from '../components/common/Pager';
import StatusChip from '../components/common/StatusChip';
import { RowsPerPage } from '../components/common/Fields';
import { COLORS } from '../utils/constants';
import { formatAmount, formatNumber, formatPercent } from '../utils/formatters';
import { featureLabel, labelOf } from '../utils/labels';
import axiosInstance from '../api/axiosInstance';

interface HistoryEntry {
    id: string;
    createdAt: string;
    isFraud: number;
    fraudProbability: number;
    threshold: number;
    modelLoaded: boolean;
    transactionAmount: number;
    transactionAmountBin: string;
    merchantCategory: string;
    merchantRiskScore: string;
    ipAddressType: string;
    geoVelocityBin: string;
    cvvMatchStatus: string;
    threeDsAuthResult: string;
    featureImportance: { feature: string; importance: number; value?: number }[];
}

interface PagedResponse {
    content: HistoryEntry[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

interface Stats {
    total: number;
    frauds: number;
    legitimes: number;
    fraudRate: number;
}

const formatDate = (iso: string) =>
    new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

const Importances: React.FC<{ items: HistoryEntry['featureImportance'] }> = ({ items }) => {
    if (!items?.length) {
        return <Typography variant="caption" color="text.secondary">Pas de données d'importance disponibles.</Typography>;
    }
    return (
        <>
            <Typography variant="caption" component="p" sx={{ fontWeight: 500, mt: 0, mb: 1.25 }}>
                Les 5 critères qui comptent le plus pour le modèle (les mêmes pour toutes les analyses)
            </Typography>
            <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', md: 'repeat(5, 1fr)' } }}>
                {items.slice(0, 5).map(f => (
                    <Box key={f.feature} sx={{
                        display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1, p: 1.5,
                        border: 1, borderColor: 'divider', borderRadius: '6px', backgroundColor: 'background.paper',
                    }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                            <Typography variant="caption">{featureLabel(f.feature)}</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatPercent(f.importance * 100, 1)}</Typography>
                        </Box>
                        <Box sx={{ height: 6, borderRadius: 3, backgroundColor: COLORS.track }}>
                            <Box sx={{ height: '100%', borderRadius: 3, backgroundColor: COLORS.sidebar, width: `${(f.importance / items[0].importance) * 100}%` }} />
                        </Box>
                    </Box>
                ))}
            </Box>
        </>
    );
};

export default function PredictionHistory() {
    const navigate = useNavigate();
    const [data, setData] = useState<PagedResponse | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [histRes, statsRes] = await Promise.all([
                axiosInstance.get<PagedResponse>(`/api/predict/history?page=${page}&size=${size}`),
                axiosInstance.get<Stats>('/api/predict/history/stats'),
            ]);
            setData(histRes.data);
            setStats(statsRes.data);
        } catch {
            setError('Impossible de charger l\'historique.');
        } finally {
            setLoading(false);
        }
    }, [page, size]);

    useEffect(() => { void load(); }, [load]);

    const [confirming, setConfirming] = useState(false);

    const handleClear = async () => {
        setConfirming(false);
        try {
            await axiosInstance.delete('/api/predict/history');
            if (page === 0) void load();
            else setPage(0);
        } catch {
            setError('Impossible de vider l\'historique.');
        }
    };

    const total = data?.totalElements ?? 0;
    const rows = data?.content ?? [];
    const empty = !loading && !error && total === 0;

    return (
        <Box>
            {stats && (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { title: 'Total analyses', value: formatNumber(stats.total), icon: <HistoryIcon fontSize="small" /> },
                        { title: 'Fraudes détectées', value: formatNumber(stats.frauds), tone: 'fraud' as const },
                        { title: 'Légitimes', value: formatNumber(stats.legitimes), tone: 'legitimate' as const },
                        { title: 'Taux de fraude', value: formatPercent(stats.fraudRate), tone: 'fraud' as const, icon: <PercentIcon fontSize="small" color="error" /> },
                    ].map(kpi => <Grid key={kpi.title} size={{ xs: 6, lg: 3 }}><KpiCard {...kpi} /></Grid>)}
                </Grid>
            )}

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Card>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <RowsPerPage value={size} options={[10, 20, 50]} onChange={n => { setSize(n); setPage(0); }} />
                    <Button variant="outlined" startIcon={<DeleteIcon />} disabled={total === 0} onClick={() => setConfirming(true)}>
                        Vider l'historique
                    </Button>
                </Box>
                {loading && <LinearProgress />}

                {empty ? (
                    <Box sx={{ py: 8, px: 2, textAlign: 'center' }}>
                        <Box sx={{ display: 'grid', placeItems: 'center', width: 56, height: 56, mx: 'auto', mb: 2, borderRadius: '50%', backgroundColor: COLORS.track, color: 'text.secondary' }}>
                            <HistoryToggleOffIcon />
                        </Box>
                        <Typography component="h2" variant="h6" gutterBottom>Aucune analyse enregistrée</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, mx: 'auto', mb: 2 }}>
                            Lancez une analyse depuis la page Analyse Fraudes pour retrouver son résultat ici.
                        </Typography>
                        <Button variant="contained" startIcon={<AnalyticsIcon />} onClick={() => navigate('/prediction')}>Nouvelle analyse</Button>
                    </Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ width: 56 }} />
                                        <TableCell>Date</TableCell>
                                        <TableCell align="right">Montant</TableCell>
                                        <TableCell>Catégorie</TableCell>
                                        <TableCell>IP</TableCell>
                                        <TableCell>CVV</TableCell>
                                        <TableCell>Probabilité</TableCell>
                                        <TableCell align="right">Verdict</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map(entry => {
                                        const open = expandedId === entry.id;
                                        const color = entry.isFraud === 1 ? COLORS.fraud : COLORS.legitimate;
                                        return (
                                            <React.Fragment key={entry.id}>
                                                <TableRow hover sx={{ cursor: 'pointer' }} onClick={() => setExpandedId(open ? null : entry.id)}>
                                                    <TableCell>
                                                        <IconButton size="small" aria-expanded={open} aria-label="Afficher les critères">
                                                            {open ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                                                        </IconButton>
                                                    </TableCell>
                                                    <TableCell sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{formatDate(entry.createdAt)}</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatAmount(entry.transactionAmount)}</TableCell>
                                                    <TableCell>{labelOf(entry.merchantCategory)}</TableCell>
                                                    <TableCell sx={{ color: 'text.secondary' }}>{labelOf(entry.ipAddressType)}</TableCell>
                                                    <TableCell sx={{ color: 'text.secondary' }}>{labelOf(entry.cvvMatchStatus)}</TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                            <Typography variant="caption" sx={{ width: 46, fontWeight: 600, whiteSpace: 'nowrap', color: entry.isFraud === 1 ? COLORS.fraud : COLORS.legitimateText }}>
                                                                {formatPercent(entry.fraudProbability * 100, 1)}
                                                            </Typography>
                                                            <Box sx={{ width: 90, height: 8, borderRadius: 4, backgroundColor: COLORS.track }}>
                                                                <Box sx={{ height: '100%', borderRadius: 4, width: `${entry.fraudProbability * 100}%`, backgroundColor: color }} />
                                                            </Box>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell align="right"><StatusChip isFraud={entry.isFraud} /></TableCell>
                                                </TableRow>
                                                <TableRow>
                                                    <TableCell colSpan={8} sx={{ p: 0, border: 0 }}>
                                                        <Collapse in={open} timeout="auto" unmountOnExit>
                                                            <Box sx={{ px: 3, py: 2, backgroundColor: 'background.default', borderBottom: 1, borderColor: 'divider' }}>
                                                                <Importances items={entry.featureImportance} />
                                                            </Box>
                                                        </Collapse>
                                                    </TableCell>
                                                </TableRow>
                                            </React.Fragment>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <Pager page={page} hasNext={(page + 1) * size < total} loading={loading} onPage={setPage}>
                            <Typography variant="caption" color="text.secondary">
                                {rows.length > 0 ? `${page * size + 1}–${page * size + rows.length} sur ${formatNumber(total)}` : '…'}
                            </Typography>
                        </Pager>
                    </>
                )}
            </Card>

            <Dialog open={confirming} onClose={() => setConfirming(false)}>
                <DialogTitle>Vider l'historique ?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {total > 1 ? `Les ${formatNumber(total)} analyses seront supprimées` : "L'analyse sera supprimée"} définitivement.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button variant="outlined" onClick={() => setConfirming(false)}>Annuler</Button>
                    <Button variant="contained" color="error" onClick={() => void handleClear()}>Vider l'historique</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
