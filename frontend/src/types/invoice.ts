export interface InvoiceRecord {
  invoice_no: string;
  entity_id: string;
  invoice_date: string;
  amount: number;
  n_items: number;
  country: string;
}

export interface FeatureBreakdownItem {
  name: string;
  value: number;
}

export interface PairCheckResponse {
  duplicate_probability: number;
  decision: "duplicate_risk" | "non_duplicate";
  risk_band: "HIGH" | "MEDIUM" | "LOW";
  threshold: number;
  rule_risk_score: number;
  feature_breakdown: FeatureBreakdownItem[];
  latency_ms: number;
}

export interface FlaggedPairItem {
  pair_id: number;
  inv_a: string;
  inv_b: string;
  entity_a: string;
  entity_b: string;
  amount_a: number;
  amount_b: number;
  days_diff: number;
  inv_no_sim: number;
  rule_risk_score: number;
  duplicate_probability: number;
  risk_band: "HIGH" | "MEDIUM" | "LOW";
  decision: "duplicate_risk" | "non_duplicate";
}

export interface BatchScanResponse {
  total_invoices: number;
  candidate_pairs_checked: number;
  flagged_duplicates: number;
  threshold: number;
  results: FlaggedPairItem[];
  latency_ms: number;
}

export interface HealthResponse {
  status: string;
  onnx_ready: boolean;
  champion_model: string;
  input_name: string;
  n_features: number;
  feature_names: string[];
  default_threshold: number;
}

export interface MetricsPayload {
  test_metrics?: {
    champion_model?: string;
    n_test_pairs?: number;
    test_metrics?: { f1?: number; pr_auc?: number; roc_auc?: number };
  };
  leakage_audit?: {
    cross_split_invoice_overlap?: number;
    clean_unique_invoices?: { train?: number; val?: number; test?: number };
  };
  onnx_validation?: {
    ir_version?: number;
    opset?: number;
    max_abs_diff?: number;
    median_ms_cpu?: number;
  };
}
