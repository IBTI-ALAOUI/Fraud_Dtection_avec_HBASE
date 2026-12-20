import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import ModelTrainingIcon from '@mui/icons-material/ModelTrainingOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAltOutlined';
import QueryStatsIcon from '@mui/icons-material/QueryStatsOutlined';
import { predictionApi, PredictionRequest, PredictionResponse } from '../api/predictionApi';
import { InputField, SelectField } from '../components/common/Fields';
import { Pill } from '../components/common/StatusChip';
import FraudGauge from '../components/charts/FraudGauge';
import RateBars from '../components/charts/RateBars';
import { COLORS } from '../utils/constants';
import { featureLabel, labelOf } from '../utils/labels';

const DEFAULT: PredictionRequest = {
    transaction_amount: 85.0,
    transaction_amount_bin: 'medium',
    avg_amount_deviation_sigma: 0.5,
    merchant_category: 'retail',
    merchant_risk_score: 'low_risk',
    merchant_category_vs_history: 'frequent_category',
    geo_velocity_kmh: 0,
    geo_velocity_bin: 'normal',
    geo_distance_km: 2,
    geo_distance_bin: 'same_location',
    merchant_location: 'home_city',
    country_consistency: 'same_country',
    ip_address_type: 'residential',
    device_fingerprint_match: 'known_device',
    session_duration_sec: 120,
    session_duration_bin: 'normal',
    network_carrier_type: 'wifi',
    cards_on_device_30d: 1,
    cvv_match_status: 'cvv2_match',
    three_ds_auth_result: 'frictionless_pass',
    tokenization_used: 'network_token_wallet',
    failed_attempts_before_success: 0,
    transaction_velocity_1h: 'within_normal',
    time_of_transaction: 'afternoon_12_18',
    account_credential_change_recency: 'no_recent_change',
    card_present_cnp: 'cnp_online',
    order_shipping_speed: 'standard',
    account_age_days: 730,
    chargeback_history_count: 0,
    customer_type: 'customer_based',
};

/** Tranches du dataset, calculées à partir de la valeur pour rester cohérentes avec elle. */
const withBins = (f: PredictionRequest): PredictionRequest => ({
    ...f,
    transaction_amount_bin: f.transaction_amount <= 50 ? 'low' : f.transaction_amount <= 500 ? 'medium'
        : f.transaction_amount <= 2000 ? 'high' : 'very_high',
    geo_velocity_bin: f.geo_velocity_kmh <= 50 ? 'normal' : f.geo_velocity_kmh <= 500 ? 'fast' : 'impossible',
    geo_distance_bin: f.geo_distance_km <= 50 ? 'same_location' : f.geo_distance_km <= 500 ? 'short' : 'long',
    session_duration_bin: f.session_duration_sec <= 5 ? 'bot_speed' : f.session_duration_sec <= 30 ? 'very_fast'
        : f.session_duration_sec <= 180 ? 'normal' : 'slow',
});

// ── Champs du formulaire ──────────────────────────────────────────────────────

type FieldName = keyof PredictionRequest;

interface FieldSpec {
    name: FieldName;
    /** Présent pour une liste ; les valeurs sont rangées de la plus normale à la plus risquée */
    options?: string[];
    min?: number;
    step?: number;
    /** Tranche calculée, affichée à côté du nombre */
    bin?: FieldName;
}

const SECTIONS: { title: string; width: number; fields: FieldSpec[] }[] = [
    {
        title: 'Transaction', width: 6, fields: [
            { name: 'transaction_amount', min: 0, step: 0.01, bin: 'transaction_amount_bin' },
            { name: 'avg_amount_deviation_sigma', step: 0.1 },
            {
                name: 'merchant_category',
                options: ['crypto_giftcard', 'electronics', 'grocery', 'healthcare', 'luxury', 'restaurant', 'retail', 'travel', 'utility'],
            },
            { name: 'merchant_risk_score', options: ['low_risk', 'medium_risk', 'high_risk', 'very_high_risk'] },
            {
                name: 'merchant_category_vs_history',
                options: ['frequent_category', 'occasional_category', 'rare_category', 'never_before_category', 'no_history'],
            },
        ],
    },
    {
        title: 'Géolocalisation', width: 6, fields: [
            { name: 'geo_velocity_kmh', min: 0, bin: 'geo_velocity_bin' },
            { name: 'geo_distance_km', min: 0, bin: 'geo_distance_bin' },
            { name: 'merchant_location', options: ['home_city', 'same_country', 'neighboring_country', 'foreign_far'] },
            {
                name: 'country_consistency',
                options: ['same_country', 'frequent_travel_country', 'new_country', 'high_risk_country'],
            },
        ],
    },
    {
        title: 'Sécurité', width: 4, fields: [
            { name: 'ip_address_type', options: ['residential', 'corporate', 'vpn', 'proxy', 'datacenter', 'tor'] },
            {
                name: 'device_fingerprint_match',
                options: ['known_device', 'new_device', 'unknown_device', 'emulator', 'spoofed'],
            },
            { name: 'network_carrier_type', options: ['wifi', 'mobile_data', 'corporate_vpn', 'datacenter_hosting'] },
            { name: 'cvv_match_status', options: ['cvv2_match', 'icvv_match', 'not_provided', 'cvv2_mismatch'] },
            {
                name: 'three_ds_auth_result',
                options: ['frictionless_pass', 'challenge_pass', 'not_enrolled', 'bypassed', 'challenge_fail'],
            },
            {
                name: 'tokenization_used',
                options: ['network_token_wallet', 'emv_chip_token', 'issuer_token', 'raw_pan_online', 'raw_pan_manual_entry'],
            },
            { name: 'failed_attempts_before_success', min: 0 },
            { name: 'session_duration_sec', min: 0, bin: 'session_duration_bin' },
            { name: 'cards_on_device_30d', min: 0 },
        ],
    },
    {
        title: 'Profil client', width: 4, fields: [
            { name: 'account_age_days', min: 0 },
            { name: 'chargeback_history_count', min: 0 },
            { name: 'transaction_velocity_1h', options: ['within_normal', '2x_baseline', '5x_baseline', 'burst_pattern'] },
            {
                name: 'time_of_transaction',
                options: ['morning_6_12', 'afternoon_12_18', 'evening_18_24', 'late_night_0_5'],
            },
            {
                name: 'account_credential_change_recency',
                options: ['no_recent_change', 'changed_7_30d_ago', 'changed_1_7d_ago', 'changed_within_24h', 'not_applicable'],
            },
            {
                name: 'card_present_cnp',
                options: ['card_present_chip', 'card_present_swipe', 'contactless', 'cnp_online', 'cnp_moto', 'manual_entry'],
            },
            {
                name: 'order_shipping_speed',
                options: ['standard', 'expedited', 'in_store_pickup', 'overnight', 'same_day'],
            },
            { name: 'customer_type', options: ['customer_based', 'global'] },
        ],
    },
];

// ── Résultat ──────────────────────────────────────────────────────────────────

const EmptyResult: React.FC<{ loading: boolean }> = ({ loading }) => (
    <Box sx={{ py: 5, textAlign: 'center' }}>
        <Box sx={{
            display: 'grid', placeItems: 'center', width: 56, height: 56, mx: 'auto', mb: 2,
            borderRadius: '50%', backgroundColor: COLORS.track, color: 'text.secondary',
        }}>
            {loading ? <CircularProgress size={26} /> : <QueryStatsIcon />}
        </Box>
        <Typography component="h2" variant="h6" gutterBottom>{loading ? 'Analyse en cours…' : 'Aucune analyse effectuée'}</Typography>
        {!loading && (
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320, mx: 'auto' }}>
                Renseignez la transaction puis cliquez sur « Analyser la transaction » pour obtenir la prédiction du modèle.
            </Typography>
        )}
    </Box>
);

const Result: React.FC<{ result: PredictionResponse }> = ({ result }) => {
    const { is_fraud, fraud_probability: probability, threshold, feature_importance: importances } = result;
    if (probability < 0) {
        return <Alert severity="warning">Le service de prédiction est indisponible. Démarrez le service ML (port 8000), puis relancez l'analyse.</Alert>;
    }
    const fraud = is_fraud === 1;
    const top = (importances ?? []).slice(0, 5);

    return (
        <>
            <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start', pb: 2, borderBottom: 1, borderColor: 'divider' }}>
                <Box>
                    <Typography variant="caption" color="text.secondary">Verdict du modèle</Typography>
                    <Typography component="h2" variant="h5" sx={{ color: fraud ? COLORS.fraud : COLORS.legitimateText }}>
                        {fraud ? 'Transaction frauduleuse' : 'Transaction légitime'}
                    </Typography>
                </Box>
                {fraud ? <Pill tone="fraud">Risque élevé</Pill>
                    : probability >= 0.3 ? <Pill tone="warning">Risque modéré</Pill>
                        : <Pill tone="legitimate">Risque faible</Pill>}
            </Stack>
            <FraudGauge probability={probability} threshold={threshold} color={fraud ? COLORS.fraud : COLORS.legitimate} />
            {!result.model_loaded && <Alert severity="warning" sx={{ mb: 2 }}>Modèle non chargé : ce résultat est simulé.</Alert>}
            {top.length > 0 && (
                <Box sx={{ pt: 2.5, borderTop: 1, borderColor: 'divider' }}>
                    <Typography component="h3" variant="body1" sx={{ fontWeight: 600 }}>Les 5 critères qui comptent le plus</Typography>
                    <Typography variant="caption" component="p" color="text.secondary" sx={{ mt: 0.25, mb: 2 }}>
                        Leur poids dans le modèle, le même pour toutes les analyses.
                    </Typography>
                    <RateBars digits={1} color={COLORS.sidebar} max={top[0].importance * 100}
                        rows={top.map(f => ({ label: featureLabel(f.feature), rate: f.importance * 100 }))} />
                </Box>
            )}
        </>
    );
};

// ── Page principale ───────────────────────────────────────────────────────────

export default function PredictionForm() {
    const [form, setForm] = useState<PredictionRequest>(DEFAULT);
    const [result, setResult] = useState<PredictionResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const resultRef = useRef<HTMLDivElement>(null);

    // Sur téléphone, le résultat est sous le formulaire : on l'amène à l'écran
    useEffect(() => {
        if (result || error) resultRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [result, error]);

    const set = (field: FieldName, value: unknown) =>
        setForm(prev => withBins({ ...prev, [field]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            setResult(await predictionApi.predict(form));
        } catch {
            setError('Service ML inaccessible. Vérifiez que le service tourne sur le port 8000.');
        } finally {
            setLoading(false);
        }
    };

    const renderField = ({ name, options, min, step = 1, bin }: FieldSpec) => options ? (
        <SelectField label={featureLabel(name)} value={String(form[name])} onChange={v => set(name, v)}
            options={options.map(value => ({ value, label: labelOf(value) }))} />
    ) : (
        <InputField label={featureLabel(name)} type="number" value={form[name]} inputProps={{ min, step }}
            hint={bin && labelOf(String(form[bin]))} onChange={e => set(name, parseFloat(e.target.value) || 0)} />
    );

    return (
        <Grid container spacing={3} component="form" onSubmit={handleSubmit}>
            <Grid size={{ xs: 12, lg: 7 }}>
                <Stack spacing={2}>
                    {SECTIONS.map(({ title, width, fields }) => (
                        <Card key={title} sx={{ p: 3 }}>
                            <Typography component="h2" variant="h6" sx={{ pb: 1.5, mb: 2, borderBottom: 1, borderColor: 'divider' }}>{title}</Typography>
                            <Grid container spacing={2}>
                                {fields.map(field => (
                                    <Grid key={field.name} size={{ xs: 12, sm: field.name === 'merchant_category_vs_history' ? 12 : width }}>
                                        {renderField(field)}
                                    </Grid>
                                ))}
                            </Grid>
                        </Card>
                    ))}
                </Stack>
                <Stack direction="row" spacing={2} useFlexGap sx={{ mt: 2.5, flexWrap: 'wrap' }}>
                    <Button type="submit" variant="contained" disabled={loading} startIcon={<ModelTrainingIcon />} sx={{ px: 2.5 }}>
                        Analyser la transaction
                    </Button>
                    <Button variant="outlined" startIcon={<RestartAltIcon />} sx={{ px: 2.5 }}
                        onClick={() => { setForm(DEFAULT); setResult(null); setError(null); }}>
                        Réinitialiser
                    </Button>
                </Stack>
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
                <Card ref={resultRef} aria-live="polite" sx={{ p: 3, position: { lg: 'sticky' }, top: 88, scrollMarginTop: 88 }}>
                    {error ? <Alert severity="error">{error}</Alert>
                        : result ? <Result result={result} /> : <EmptyResult loading={loading} />}
                </Card>
            </Grid>
        </Grid>
    );
}
