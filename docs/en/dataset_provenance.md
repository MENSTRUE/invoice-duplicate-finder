# Dataset Provenance & Dataset Card

## Verified Upstream Sources
1. **`uci_online_retail_1_invoices.csv`:**
   * **Upstream URL:** https://archive.ics.uci.edu/dataset/352/online+retail (UCI Online Retail, ID 352)
   * **Line-Item Volume:** 60,000 rows (`InvoiceNo`, `StockCode`, `Description`, `Quantity`, `InvoiceDate`, `UnitPrice`, `CustomerID`, `Country`).
   * **License:** **CC BY 4.0**.
2. **`uci_online_retail_2_invoices.csv`:**
   * **Upstream URL:** https://archive.ics.uci.edu/dataset/502/online+retail+ii (UCI Online Retail II, ID 502)
   * **Line-Item Volume:** 60,000 rows (`Invoice`, `StockCode`, `Description`, `Quantity`, `InvoiceDate`, `Price`, `Customer ID`, `Country`).
   * **License:** **CC BY 4.0**.

## Re-acquisition & Aggregation
Download both datasets from UCI above and place them in [Kaggle Dataset (`wafabila/day-72-dataset`)](https://www.kaggle.com/datasets/wafabila/day-72-dataset) (or local `day72_invoiceduplicate_finder/`). The notebook aggregates line items into `4,282` unique invoices after dropping credit notes (`C*`) and non-positive amounts.
