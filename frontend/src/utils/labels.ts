/** Noms lisibles des valeurs du dataset. */
const LABELS: Record<string, string> = {
  // Segments et types de client
  A_established: 'Clients établis', B_regular: 'Clients réguliers', C_new: 'Nouveaux clients', D_guest: 'Invités',
  customer_based: 'Client enregistré', global: 'Invité',
  // Tranches de montant
  low: "Jusqu'à 50 $", medium: '50 à 500 $', high: '500 à 2 000 $', very_high: 'Plus de 2 000 $',
  // Marchand
  crypto_giftcard: 'Crypto et cartes cadeaux', electronics: 'Électronique', grocery: 'Alimentation',
  healthcare: 'Santé', luxury: 'Luxe', restaurant: 'Restaurant', retail: 'Commerce', travel: 'Voyage',
  utility: 'Factures', low_risk: 'Faible', medium_risk: 'Moyen', high_risk: 'Élevé', very_high_risk: 'Très élevé',
  frequent_category: 'Habituelle', occasional_category: 'Occasionnelle', rare_category: 'Rare',
  never_before_category: 'Jamais vue', no_history: 'Aucun historique',
  // Lieu
  normal: 'Normale', fast: 'Rapide', impossible: 'Impossible',
  same_location: 'Même lieu', short: 'Courte', long: 'Longue',
  home_city: 'Ville du client', neighboring_country: 'Pays voisin', foreign_far: 'Pays lointain',
  same_country: 'Même pays', frequent_travel_country: 'Pays visité souvent', new_country: 'Nouveau pays',
  high_risk_country: 'Pays à haut risque',
  // Connexion et appareil
  residential: 'Domicile', corporate: 'Entreprise', vpn: 'VPN', proxy: 'Proxy', datacenter: 'Centre de données', tor: 'Tor',
  known_device: 'Connu', new_device: 'Nouveau', unknown_device: 'Inconnu', emulator: 'Émulateur', spoofed: 'Falsifié',
  wifi: 'Wi-Fi', mobile_data: 'Données mobiles', corporate_vpn: "VPN d'entreprise", datacenter_hosting: 'Hébergeur',
  bot_speed: 'Robot', very_fast: 'Très rapide', slow: 'Lente',
  // Paiement
  cvv2_match: 'Correct', icvv_match: 'Correct (puce)', cvv2_mismatch: 'Incorrect', not_provided: 'Non fourni',
  frictionless_pass: 'Réussie sans code', challenge_pass: 'Réussie avec code', challenge_fail: 'Échouée',
  not_enrolled: 'Non inscrite', bypassed: 'Contournée',
  network_token_wallet: 'Portefeuille mobile', emv_chip_token: 'Puce EMV', issuer_token: 'Jeton de la banque',
  raw_pan_online: 'Non, numéro en ligne', raw_pan_manual_entry: 'Non, saisie manuelle',
  card_present_chip: 'Carte à puce', card_present_swipe: 'Bande magnétique', contactless: 'Sans contact',
  cnp_online: 'En ligne', cnp_moto: 'Téléphone, courrier', manual_entry: 'Saisie manuelle',
  standard: 'Standard', expedited: 'Accélérée', in_store_pickup: 'Retrait en magasin', overnight: 'Le lendemain',
  same_day: 'Le jour même',
  // Habitudes
  within_normal: 'Normale', '2x_baseline': '2 fois la normale', '5x_baseline': '5 fois la normale',
  burst_pattern: 'Rafale',
  late_night_0_5: 'Nuit (0h-5h)', morning_6_12: 'Matin (6h-12h)', afternoon_12_18: 'Après-midi (12h-18h)',
  evening_18_24: 'Soir (18h-24h)',
  no_recent_change: 'Aucune récente', changed_7_30d_ago: 'Il y a 7 à 30 jours', changed_1_7d_ago: 'Il y a 1 à 7 jours',
  changed_within_24h: 'Moins de 24 h', not_applicable: 'Sans objet',
};

/** Noms des critères du modèle, partagés par le formulaire et les résultats. */
const FEATURES: Record<string, string> = {
  transaction_amount: 'Montant ($)', transaction_amount_bin: 'Tranche de montant',
  avg_amount_deviation_sigma: 'Déviation (σ)', merchant_category: 'Catégorie du marchand',
  merchant_risk_score: 'Risque du marchand', merchant_category_vs_history: "Catégorie selon l'historique",
  geo_velocity_kmh: 'Vitesse (km/h)', geo_velocity_bin: 'Tranche de vitesse',
  geo_distance_km: 'Distance (km)', geo_distance_bin: 'Tranche de distance',
  merchant_location: 'Lieu du marchand', country_consistency: 'Cohérence du pays',
  ip_address_type: "Type d'IP", device_fingerprint_match: "Empreinte de l'appareil", network_carrier_type: 'Réseau',
  cvv_match_status: 'CVV', three_ds_auth_result: 'Authentification 3DS', tokenization_used: 'Tokenisation',
  failed_attempts_before_success: 'Tentatives échouées', session_duration_sec: 'Durée de session (s)',
  session_duration_bin: 'Tranche de durée', cards_on_device_30d: "Cartes sur l'appareil",
  account_age_days: 'Ancienneté (jours)', chargeback_history_count: 'Chargebacks',
  transaction_velocity_1h: 'Activité sur 1 h', time_of_transaction: 'Moment de la journée',
  account_credential_change_recency: 'Modification des identifiants', card_present_cnp: 'Type de paiement',
  order_shipping_speed: 'Livraison', customer_type: 'Type de client', customer_id: 'Client',
};

export const labelOf = (value: string | null | undefined): string => (value ? LABELS[value] ?? value : '—');
export const featureLabel = (name: string): string => FEATURES[name] ?? name;
