# Business Details Required Before Launch

This website is currently running in **Development Preview** mode (`previewMode: true` in `business.config.json`). Search engine indexing is disabled (`noindex, nofollow` and `Disallow: /` in `robots.txt`) until all essential business details below are confirmed and populated.

Do **not** publish this website for Google Ads campaigns or Google Ads Advertiser / Business Operations Verification while any required item remains `Pending`.

---

## 1. Centralized Configuration File

All pending details live in one file: `business.config.json`.

Once confirmed by the business owner, update `business.config.json` and run:

```bash
node scripts/sync-config.mjs
```

When ready to publish (`previewMode: false`), run:

```bash
node scripts/sync-config.mjs --verify-production
```

The verification script blocks production readiness if any required field still equals `"Pending"` or is empty.

---

## 2. Pending Information Checklist

| Config Key (`business.config.json`) | Required Information | Source / Notes |
| --- | --- | --- |
| `legalEnterpriseName` | Legal registered enterprise name | Must match Udyam Registration Certificate verbatim |
| `proprietorName` | Proprietor / authorized owner name | Must match Udyam Registration Certificate |
| `udyamRegistrationNumber` | Official Udyam Registration Number | Format `UDYAM-XX-00-0000000`; copy directly from certificate |
| `registeredAddress` | Complete street/building business address | Must match Udyam certificate and Google Ads verification profile |
| `cityState` | City and State | e.g., City, State, India |
| `pinCode` | 6-digit Indian PIN code | Must match registered business location |
| `officialEmail` | Official business email address | Domain-matched business email recommended (avoid personal addresses if possible) |
| `operatingHours` | Confirmed business operating hours | e.g., `Monday – Saturday, 9:00 AM – 7:00 PM` (do not invent hours) |
| `serviceCoverageAreas` | Confirmed local service coverage areas | List only neighbourhoods/city zones actively served |
| `inspectionAndVisitingCharges` | Inspection / visiting fee policy in INR | Confirm exact visiting fee rules, when waived/charged, and payment timing |
| `repairWarrantyTerms` | Post-repair warranty / service terms | Confirm whether any workmanship or spare-part warranty applies, duration, and exclusions |
| `serviceDeliveryModel` | Actual service delivery model | Confirm who receives enquiries, arranges visits, performs repairs (in-house vs. independent/partner technicians), collects payment, issues receipts, and resolves complaints |
| `whatsappAvailable` | Whether `+91 9580659559` supports WhatsApp Business | Set to `true` only after verifying active WhatsApp support; otherwise telephone booking remains active |
| `finalDomain` | Live HTTPS production domain | e.g., `https://www.yourdomain.in` (used in canonical tags, Open Graph URLs, JSON-LD, `sitemap.xml`, and `robots.txt`) |
| `policyEffectiveDate` | Effective date for legal policy pages | Set the launch date before publishing Privacy Policy, Terms & Conditions, Refund Policy, and Disclaimer |

---

## 3. Additional Pre-Launch Confirmations

1. **Service Capability Confirmation:**
   - Confirm whether AC installation/uninstallation is offered.
   - Confirm whether Smart TV hardware diagnostics are supported.
   - Confirm exact supported kitchen appliances (mixer grinders, induction cooktops, electric kettles, food processors, etc.).
   - Confirm whether chimney deep-cleaning or motor replacement is performed directly.
   - Confirm replacement part sourcing arrangements and customer approval steps.
2. **Independent Service Provider Disclosure:**
   - Confirm that Doorstep Appliances Repair operates strictly as an independent appliance repair provider with no manufacturer authorization.
3. **Cancellation & Refund Terms:**
   - Confirm cancellation rules before and after technician dispatch, inspection fee applicability, advance payment handling (if any), and actual refund processing timeline.
4. **Optional Map & Analytics:**
   - Provide `googleMapsEmbedUrl` only if the business has a verified customer-facing or registered location map to display. If the business operates purely as a doorstep service without walk-in reception, keep the explanation on `contact.html` accurate.
   - Keep `analyticsEnabled: false` unless privacy-compliant tracking and consent updates are confirmed.
5. **Google Ads Verification Consistency:**
   - Ensure the legal entity name, address, phone number (`+91 9580659559`), and Udyam details match the Google Ads Advertiser / Business Operations Verification submission identically.
   - If an external agency manages the website or Google Ads account, disclose the agency-client relationship accurately when requested by Google.
   - Note: Completing these website checks improves operational transparency, but does not by itself guarantee Google Ads approval.
