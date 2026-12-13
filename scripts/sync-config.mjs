#!/usr/bin/env node
/**
 * Doorstep Appliances Repair — Centralized Config Sync & Pre-Launch Validator
 *
 * Reads `business.config.json` and synchronizes:
 * - Business fields across all HTML files ([data-config="..."])
 * - Development preview banner & operating hours visibility
 * - WhatsApp action toggles ([data-whatsapp-control] + body[data-whatsapp-available])
 * - Robots meta tags, canonical URLs, Open Graph URLs, and JSON-LD structured data
 * - robots.txt and sitemap.xml
 *
 * Usage:
 *   node scripts/sync-config.mjs
 *   node scripts/sync-config.mjs --verify-production
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'business.config.json');
const VERIFY_PRODUCTION = process.argv.includes('--verify-production');

const PUBLIC_PAGES = [
  'index.html',
  'about.html',
  'services.html',
  'contact.html',
  'privacy-policy.html',
  'terms-and-conditions.html',
  'refund-policy.html',
  'disclaimer.html'
];

const ALL_HTML = [...PUBLIC_PAGES, '404.html'];

const REQUIRED_FIELDS_FOR_PRODUCTION = [
  'legalEnterpriseName',
  'proprietorName',
  'udyamRegistrationNumber',
  'registeredAddress',
  'cityState',
  'pinCode',
  'officialEmail',
  'operatingHours',
  'serviceCoverageAreas',
  'inspectionAndVisitingCharges',
  'repairWarrantyTerms',
  'serviceDeliveryModel',
  'finalDomain',
  'policyEffectiveDate'
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isPending(val) {
  if (val === null || val === undefined) return true;
  const trimmed = String(val).trim();
  return trimmed === '' || /^pending/i.test(trimmed);
}

function computeFullAddress(b) {
  if (isPending(b.registeredAddress) || isPending(b.cityState) || isPending(b.pinCode)) {
    return 'Pending';
  }
  return `${b.registeredAddress}, ${b.cityState} - ${b.pinCode}, ${b.country || 'India'}`;
}

function computeBaseUrl(b) {
  if (isPending(b.finalDomain) || String(b.finalDomain).includes('.invalid')) {
    return 'https://pending-domain-confirmation.invalid';
  }
  return String(b.finalDomain).replace(/\/+$/, '');
}

function toggleHiddenAttr(tagHtml, shouldHide) {
  const withoutHidden = tagHtml.replace(/\s+hidden(?:="[^"]*")?/gi, '');
  if (shouldHide) {
    return withoutHidden.replace(/>$/, ' hidden>');
  }
  return withoutHidden;
}

function buildIndexJsonLd(b, baseUrl, previewMode) {
  const graph = [
    {
      '@type': 'Organization',
      name: b.tradingName,
      url: `${baseUrl}/`,
      telephone: b.phoneDisplay,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: b.phoneDisplay,
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['en', 'hi']
      }
    },
    {
      '@type': 'WebSite',
      name: b.tradingName,
      url: `${baseUrl}/`
    },
    {
      '@type': 'Service',
      serviceType: b.industry,
      provider: {
        '@type': 'Organization',
        name: b.tradingName,
        telephone: b.phoneDisplay
      },
      areaServed: {
        '@type': 'Country',
        name: 'India'
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Household Appliance Repair Services',
        itemListElement: [
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'AC Repair and Service' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Refrigerator Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Washing Machine Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Microwave Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'LED and LCD TV Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Geyser Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Kitchen Appliance Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'RO Water Purifier Repair' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Kitchen Chimney Repair' } }
        ]
      }
    }
  ];

  if (!previewMode && !isPending(b.registeredAddress) && !isPending(b.cityState) && !isPending(b.pinCode)) {
    graph.push({
      '@type': 'LocalBusiness',
      name: b.tradingName,
      legalName: b.legalEnterpriseName,
      url: `${baseUrl}/`,
      telephone: b.phoneDisplay,
      email: b.officialEmail,
      priceRange: 'INR',
      address: {
        '@type': 'PostalAddress',
        streetAddress: b.registeredAddress,
        addressLocality: b.cityState,
        postalCode: b.pinCode,
        addressCountry: 'IN'
      },
      areaServed: b.serviceCoverageAreas
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('Error: business.config.json not found.');
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const b = config.business || {};
  const previewMode = Boolean(config.previewMode);

  // Check for forbidden GST references anywhere in config
  const rawConfigText = JSON.stringify(config);
  if (/\bgstin?\b/i.test(rawConfigText)) {
    console.error('Policy Error: GST/GSTIN fields must never appear in business.config.json.');
    process.exit(1);
  }

  // Validate production requirements
  if (VERIFY_PRODUCTION || !previewMode) {
    const missing = REQUIRED_FIELDS_FOR_PRODUCTION.filter((key) => isPending(b[key]));
    if (previewMode) {
      missing.push('previewMode (must be false for production)');
    }
    if (!isPending(b.finalDomain) && (!String(b.finalDomain).startsWith('https://') || String(b.finalDomain).includes('.invalid'))) {
      missing.push('finalDomain (must be a valid https:// domain)');
    }
    if (missing.length > 0) {
      console.error('Production readiness check FAILED. Incomplete fields:');
      missing.forEach((m) => console.error(`  - ${m}`));
      process.exit(1);
    }
  }

  const baseUrl = computeBaseUrl(b);
  const fullAddress = computeFullAddress(b);
  const valueMap = {
    legalEnterpriseName: b.legalEnterpriseName || 'Pending',
    proprietorName: b.proprietorName || 'Pending',
    udyamRegistrationNumber: b.udyamRegistrationNumber || 'Pending',
    fullAddress,
    officialEmail: b.officialEmail || 'Pending',
    operatingHours: b.operatingHours || 'Pending',
    serviceCoverageAreas: b.serviceCoverageAreas || 'Pending',
    inspectionAndVisitingCharges: b.inspectionAndVisitingCharges || 'Pending',
    repairWarrantyTerms: b.repairWarrantyTerms || 'Pending',
    serviceDeliveryModel: b.serviceDeliveryModel || 'Pending',
    policyEffectiveDate: b.policyEffectiveDate || 'Pending'
  };

  for (const fileName of ALL_HTML) {
    const filePath = path.join(ROOT, fileName);
    if (!fs.existsSync(filePath)) continue;

    let html = fs.readFileSync(filePath, 'utf8');

    // Sync body attributes
    html = html.replace(
      /<body[^>]*>/i,
      `<body data-whatsapp-available="${b.whatsappAvailable ? 'true' : 'false'}" data-preview-mode="${previewMode ? 'true' : 'false'}">`
    );

    // Sync robots meta (keep 404 non-indexable always)
    if (fileName !== '404.html') {
      const robotsContent = previewMode ? 'noindex, nofollow' : 'index, follow';
      html = html.replace(
        /<meta name="robots" content="[^"]*" data-robots-meta>/i,
        `<meta name="robots" content="${robotsContent}" data-robots-meta>`
      );
    }

    // Sync canonical and og:url
    const pageRel = fileName === 'index.html' ? '/' : `/${fileName}`;
    const fullPageUrl = `${baseUrl}${pageRel}`;
    html = html.replace(
      /<link rel="canonical" href="[^"]*" data-canonical>/i,
      `<link rel="canonical" href="${escapeHtml(fullPageUrl)}" data-canonical>`
    );
    html = html.replace(
      /<meta property="og:url" content="[^"]*" data-og-url>/i,
      `<meta property="og:url" content="${escapeHtml(fullPageUrl)}" data-og-url>`
    );

    // Sync [data-config="..."] spans
    html = html.replace(
      /(<span\b[^>]*data-config="([^"]+)"[^>]*>)[\s\S]*?(<\/span>)/gi,
      (match, open, key, close) => {
        if (!(key in valueMap)) return match;
        return `${open}${escapeHtml(valueMap[key])}${close}`;
      }
    );

    // Sync visibility toggles
    html = html.replace(/<div\b[^>]*data-preview-banner[^>]*>/gi, (tag) => toggleHiddenAttr(tag, !previewMode));
    html = html.replace(/<span\b[^>]*data-top-hours[^>]*>/gi, (tag) => toggleHiddenAttr(tag, isPending(b.operatingHours)));
    html = html.replace(/<a\b[^>]*data-whatsapp-control[^>]*>/gi, (tag) => toggleHiddenAttr(tag, !b.whatsappAvailable));

    // Sync JSON-LD on index, services, about, contact
    if (fileName === 'index.html') {
      const jsonLd = buildIndexJsonLd(b, baseUrl, previewMode);
      html = html.replace(
        /<script type="application\/ld\+json" data-schema="site">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json" data-schema="site">\n${jsonLd.split('\n').map((l) => `  ${l}`).join('\n')}\n  </script>`
      );
    } else if (fileName === 'services.html') {
      html = html.replace(/https:\/\/[^"'\s]+\/services\.html#/g, `${baseUrl}/services.html#`);
    } else if (fileName === 'about.html' || fileName === 'contact.html') {
      html = html.replace(/("url":\s*")https:\/\/[^"]+(")/i, `$1${fullPageUrl}$2`);
    }

    // Verify no GST text slipped into HTML
    if (/\bgstin?\b/i.test(html)) {
      console.error(`Policy Error: Forbidden GST reference detected in ${fileName}`);
      process.exit(1);
    }

    fs.writeFileSync(filePath, html, 'utf8');
  }

  // Sync robots.txt
  const robotsTxt = previewMode
    ? `# Development preview mode: indexing is disabled until business details are verified.\n# Run \`node scripts/sync-config.mjs --verify-production\` after updating business.config.json.\nUser-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

  // Sync sitemap.xml
  const urlEntries = PUBLIC_PAGES.map((file) => {
    const loc = file === 'index.html' ? `${baseUrl}/` : `${baseUrl}/${file}`;
    const priority = file === 'index.html' ? '1.0' : file === 'services.html' ? '0.9' : (file === 'about.html' || file === 'contact.html') ? '0.8' : '0.4';
    const changefreq = priority === '0.4' ? 'yearly' : 'monthly';
    return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  }).join('\n');
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`Synced configuration across ${ALL_HTML.length} HTML files, robots.txt, and sitemap.xml (previewMode=${previewMode}, whatsappAvailable=${Boolean(b.whatsappAvailable)}).`);
}

main();
