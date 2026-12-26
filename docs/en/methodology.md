# Methodology & Pairwise Feature Engineering

1. **Invoice Aggregation:** Sums `Quantity * Price` per `(invoice_no, entity_id)`.
2. **Zero-Leakage Invoice-Level Split:** Splits unique invoices 70/15/15 (`train: 2,997`, `val: 642`, `test: 643`) by `invoice_key` **prior** to pair generation (`cross_split_invoice_overlap = 0`).
3. **10 Pairwise Features:** `amount_abs_diff`, `amount_rel_diff`, `amount_exact_match`, `same_entity`, `days_diff`, `inv_no_sim`, `inv_no_prefix_match`, `item_count_diff`, `same_country`, and transparent `rule_risk_score`.
4. **Train-Only Scaling:** `StandardScaler` fit strictly on the 8,991 training pairs.
