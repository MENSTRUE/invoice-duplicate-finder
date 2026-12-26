# Limitasi & Batasan Klaim

1. **Controlled Benchmark (`F1 = 1.0000`):** Pasangan positif berasal dari mutasi terkontrol; performa pada duplikat AP/ERP dunia nyata belum dievaluasi.
2. **Skala Blocking CSV:** Dibatasi 300 invoice dan 1.500 pasangan per permintaan pada prototipe lokal.
3. **Versi Scikit-Learn:** `models/feature_scaler.joblib` mensyaratkan `scikit-learn==1.6.1`.
4. **Cakupan Fitur:** Tidak membaca teks deskripsi item atau lampiran PDF invoice.
