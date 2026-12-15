# Business Details & Google Ads Verification Checklist

The static website is configured for production hosting at **https://doorstep-appliances-repair.vercel.app** (`indexingEnabled: true`, `robots.txt` `Allow: /`, live `sitemap.xml`, canonical URLs, and Open Graph metadata).

---

## 1. Confirmed & Populated Details (`business.config.json`)

- **Trading Name:** `Doorstep Appliances Repair`
- **Customer Support Phone:** `+91 9580659559`
- **Legal Enterprise Name:** `DOORSTEP APPLIANCES REPAIR` (from `udhyam certificate.pdf`)
- **Udyam Registration Number:** `UDYAM-UP-71-0072510` (Micro Enterprise — Services; NIC `95221`)
- **Registered Business Address:** `Sitarampurwa, VTC: Phoolpur, PO: Phoolpur, Block: Sidhauli, Sitapur, Uttar Pradesh - 261302, India`
- **Official Business Email:** `virendrakumar20052002@gmail.com`
- **Production Domain (`finalDomain`):** `https://doorstep-appliances-repair.vercel.app`
- **Policy Effective Date (`policyEffectiveDate`):** `15 December 2026`

**Privacy & Security Notes:**
- `udhyam certificate.pdf` is excluded via `.gitignore` and `.vercelignore` so the raw government PDF is not committed to GitHub or served publicly on Vercel.
- GST fields are intentionally omitted because the business does not hold GST registration.

---

## 2. Optional / Google Ads Verification Confirmations Still Pending

Before running Google Ads Advertiser Verification or Business Operations Verification, confirm and update the remaining items in `business.config.json` and run `node scripts/sync-config.mjs --verify-ads`:

| Config Key (`business.config.json`) | Required Information | Notes |
| --- | --- | --- |
| `proprietorName` | Legal proprietor name | Not printed on the Udyam certificate PDF; confirm exact legal name |
| `operatingHours` | Confirmed operating hours | Currently displayed as `"Confirmed upon enquiry"` until hours are confirmed |
| `serviceCoverageAreas` | Confirmed service coverage areas | Currently displayed as `"Confirmed upon enquiry"` until exact areas are confirmed |
| `inspectionAndVisitingCharges` | Visiting / inspection fee terms (INR) | Confirm exact inspection fee rules and waiver conditions, if any |
| `repairWarrantyTerms` | Repair / spare-part warranty terms | Confirm whether workmanship or spare-part warranty applies, duration, and exclusions |
| `serviceDeliveryModel` | Actual service delivery model | Confirm in-house vs. independent/partner technicians, payment collection, receipt issuance, and complaint handling |
| `whatsappAvailable` | WhatsApp support on `+91 9580659559` | Remains `false` (telephone booking active) until confirmed |

**Phone Number Consistency Note:** Ensure phone details across your website (`+91 9580659559`) and Udyam record (`8957714541`) align with your Google Ads verification profile when requested.
