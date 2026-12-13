# Store money as integer paise

Every **Amount** is stored and calculated as a whole number of paise
(₹1,250.50 is `125050`), and converted to rupees only when shown. Decimal
rupees drift (`0.1 + 0.2 !== 0.3`), so a settled group could show a balance
that is not quite zero; whole rupees cannot record a ₹99.50 expense. Changing
this later means migrating every group already saved in the browser.

## Considered Options

- Rupees as a decimal number: rejected because of floating-point drift.
- Whole rupees only: rejected because real bills have paise.
