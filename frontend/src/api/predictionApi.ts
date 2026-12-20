import axiosInstance from './axiosInstance';
import type { FeatureImportance } from '../types/dashboard';

export interface PredictionRequest {
  transaction_amount: number;
  transaction_amount_bin: 'high' | 'low' | 'medium' | 'very_high';
  avg_amount_deviation_sigma: number;
  merchant_category: 'crypto_giftcard' | 'electronics' | 'grocery' | 'healthcare' | 'luxury' | 'restaurant' | 'retail' | 'travel' | 'utility';
  merchant_risk_score: 'high_risk' | 'low_risk' | 'medium_risk' | 'very_high_risk';
  merchant_category_vs_history: 'frequent_category' | 'never_before_category' | 'no_history' | 'occasional_category' | 'rare_category';
  geo_velocity_kmh: number;
  geo_velocity_bin: 'fast' | 'impossible' | 'normal';
  geo_distance_km: number;
  geo_distance_bin: 'long' | 'same_location' | 'short';
  merchant_location: 'foreign_far' | 'home_city' | 'neighboring_country' | 'same_country';
  country_consistency: 'frequent_travel_country' | 'high_risk_country' | 'new_country' | 'same_country';
  ip_address_type: 'corporate' | 'datacenter' | 'proxy' | 'residential' | 'tor' | 'vpn';
  device_fingerprint_match: 'emulator' | 'known_device' | 'new_device' | 'spoofed' | 'unknown_device';
  session_duration_sec: number;
  session_duration_bin: 'bot_speed' | 'normal' | 'slow' | 'very_fast';
  network_carrier_type: 'corporate_vpn' | 'datacenter_hosting' | 'mobile_data' | 'wifi';
  cards_on_device_30d: number;
  cvv_match_status: 'cvv2_match' | 'cvv2_mismatch' | 'icvv_match' | 'not_provided';
  three_ds_auth_result: 'bypassed' | 'challenge_fail' | 'challenge_pass' | 'frictionless_pass' | 'not_enrolled';
  tokenization_used: 'emv_chip_token' | 'issuer_token' | 'network_token_wallet' | 'raw_pan_manual_entry' | 'raw_pan_online';
  failed_attempts_before_success: number;
  transaction_velocity_1h: '2x_baseline' | '5x_baseline' | 'burst_pattern' | 'within_normal';
  time_of_transaction: 'afternoon_12_18' | 'evening_18_24' | 'late_night_0_5' | 'morning_6_12';
  account_credential_change_recency: 'changed_1_7d_ago' | 'changed_7_30d_ago' | 'changed_within_24h' | 'no_recent_change' | 'not_applicable';
  card_present_cnp: 'card_present_chip' | 'card_present_swipe' | 'cnp_moto' | 'cnp_online' | 'contactless' | 'manual_entry';
  order_shipping_speed: 'expedited' | 'in_store_pickup' | 'overnight' | 'same_day' | 'standard';
  account_age_days: number;
  chargeback_history_count: number;
  customer_id?: number;
  customer_type: 'customer_based' | 'global';
}

export interface PredictionResponse {
  is_fraud: number;
  fraud_probability: number;
  threshold: number;
  model_loaded: boolean;
  feature_importance: FeatureImportance[];
}

export interface MlStatus {
  ml_service_available: boolean;
  ml_service_url: string;
}

export const predictionApi = {
  predict: (data: PredictionRequest) =>
    axiosInstance.post<PredictionResponse>('/api/predict', data, { timeout: 60000 }).then(r => r.data),

  status: () =>
    axiosInstance.get<MlStatus>('/api/predict/status').then(r => r.data),
};
