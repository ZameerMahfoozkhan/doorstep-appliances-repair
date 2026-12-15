# Doorstep Appliances Repair — Static Website

Lightweight, responsive, accessible 8-page static HTML5/CSS3/Vanilla JS website built for **Doorstep Appliances Repair** (India), structured for transparent customer enquiries and Google Ads Advertiser & Business Operations Verification readiness.

---

## Project Structure

```text
doorstep-appliances-repair/
├── index.html                  # Homepage (11 sections)
├── about.html                  # About Us & business registration/operations disclosures
├── services.html               # Comprehensive 9-service catalog & anchor navigation
├── contact.html                # Contact info, service request form (WhatsApp/telephone fallback)
├── privacy-policy.html         # Privacy Policy
├── terms-and-conditions.html   # Terms and Conditions
├── refund-policy.html          # Cancellation and Refund Policy
├── disclaimer.html             # Independent Service Provider & legal disclaimers
├── thank-you.html              # Confirmation page after Formspree enquiry submission
├── 404.html                    # Custom error page
├── assets/
│   ├── css/style.css           # Shared design system & self-hosted @font-face rules
│   ├── js/main.js              # Navigation, FAQ accordion, enquiry validation, WhatsApp/telephone builder
│   ├── images/                 # Optimized WebP appliance photography (no brand logos)
│   ├── fonts/                  # Self-hosted Inter & Plus Jakarta Sans WOFF2 variable fonts
│   └── icons/                  # Original SVG brand logo
├── scripts/
│   └── sync-config.mjs         # Zero-dependency Node script syncing business.config.json across HTML/SEO files
├── business.config.json        # Centralized business configuration (confirmed + pending placeholders)
├── BUSINESS_DETAILS_REQUIRED.md# Pre-launch verification checklist
├── favicon.svg                 # Original SVG house + wrench favicon
├── robots.txt                  # Controlled via indexingEnabled in business.config.json
├── sitemap.xml                 # XML sitemap for all 8 public pages
└── vercel.json                 # Static cache and security headers for Vercel deployment
```

---

## Managing Business Configuration

All pending legal, address, operational, and domain fields are centralized in `business.config.json`:

1. Fill in all confirmed details in `business.config.json`. (GST details are intentionally excluded because the business does not hold GST registration.)
2. Run the sync script to update all HTML pages, JSON-LD structured data, WhatsApp toggles, `robots.txt`, and `sitemap.xml`:
   ```bash
   node scripts/sync-config.mjs
   ```
3. Validate production readiness and sync files across the project:
   ```bash
   node scripts/sync-config.mjs --verify-production
   ```
   To also check whether all optional Google Ads business-policy fields (`proprietorName`, `operatingHours`, `serviceCoverageAreas`, `inspectionAndVisitingCharges`, `repairWarrantyTerms`, `serviceDeliveryModel`) are populated:
   ```bash
   node scripts/sync-config.mjs --verify-ads
   ```

---

## Local Preview & Deployment

- **Local preview:** Run any static file server from the project root:
  ```bash
  npx serve .
  # or
  python -m http.server 8080
  ```
- **Vercel deployment:** Deploy directly as a static project with no build framework required (`vercel.json` configures cache and security headers). Enable `"indexingEnabled": true` only once `finalDomain` and all operational details are finalized.
