# Dataset Provenance & Dataset Card

## Sumber Hulu Asli (100% Terverifikasi)
1. **`uci_online_retail_1_invoices.csv`:**
   * **URL Hulu:** https://archive.ics.uci.edu/dataset/352/online+retail (UCI Online Retail, ID 352)
   * **Volume Line-Item:** 60.000 baris (`InvoiceNo`, `StockCode`, `Description`, `Quantity`, `InvoiceDate`, `UnitPrice`, `CustomerID`, `Country`).
   * **Lisensi:** **CC BY 4.0**.
2. **`uci_online_retail_2_invoices.csv`:**
   * **URL Hulu:** https://archive.ics.uci.edu/dataset/502/online+retail+ii (UCI Online Retail II, ID 502)
   * **Volume Line-Item:** 60.000 baris (`Invoice`, `StockCode`, `Description`, `Quantity`, `InvoiceDate`, `Price`, `Customer ID`, `Country`).
   * **Lisensi:** **CC BY 4.0**.

## Agregasi & Cara Memperoleh Kembali
Kedua dataset dapat diunduh ulang langsung dari tautan UCI di atas, lalu diletakkan di [Kaggle Dataset (`wafabila/day-72-dataset`)](https://www.kaggle.com/datasets/wafabila/day-72-dataset) (atau folder lokal `day72_invoiceduplicate_finder/`). Notebook secara otomatis mengagregasi line-item menjadi `4.282` invoice unik dengan membuang *credit note* (`C*`) dan nilai `<= 0`.
