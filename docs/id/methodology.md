# Metodologi & Pairwise Feature Engineering

1. **Agregasi Invoice:** `line_amount = Quantity * Price` dijumlahkan per `(invoice_no, entity_id)`.
2. **Zero-Leakage Invoice-Level Split:** Invoice unik dibagi 70/15/15 (`train: 2.997`, `val: 642`, `test: 643`) berdasarkan `invoice_key` **sebelum** pembentukan pasangan (`cross_split_invoice_overlap = 0`).
3. **10 Fitur Pairwise:** `amount_abs_diff`, `amount_rel_diff`, `amount_exact_match`, `same_entity`, `days_diff`, `inv_no_sim` (`SequenceMatcher`), `inv_no_prefix_match`, `item_count_diff`, `same_country`, dan `rule_risk_score` (bobot transparan: `0.35` entity + `0.30` nominal + `0.20` kemiripan nomor + `0.15` kedekatan tanggal).
4. **Train-Only Scaling:** `StandardScaler` di-`fit` eksklusif pada 8.991 pasangan split `train`.
