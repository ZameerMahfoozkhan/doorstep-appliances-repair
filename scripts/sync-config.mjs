#!/usr/bin/env node
/**
 * Doorstep Appliances Repair — Centralized Config Sync & Pre-Launch Validator
 *
 * Reads `business.config.json` and synchronizes:
 * - Business fields across all HTML files ([data-config="..."])
 * - Conditional visibility for optional elements ([data-hide-if-pending], [data-top-hours], [data-whatsapp-control])
 * - Robots meta tags, canonical URLs, Open Graph URLs/images, and JSON-LD structured data
 * - robots.txt and sitemap.xml
 *
 * Usage:
 *   node scripts/sync-config.mjs
 *   node scripts/sync-config.mjs --verify-production
 *   node scripts/sync-config.mjs --verify-ads
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'business.config.json');
const VERIFY_PRODUCTION = process.argv.includes('--verify-production');
const VERIFY_ADS = process.argv.includes('--verify-ads');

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

const ALL_HTML = [...PUBLIC_PAGES, 'thank-you.html', '404.html'];

const REQUIRED_FIELDS_FOR_PRODUCTION = [
  'legalEnterpriseName',
  'udyamRegistrationNumber',
  'registeredAddress',
  'cityState',
  'pinCode',
  'officialEmail',
  'finalDomain',
  'policyEffectiveDate'
];

const RECOMMENDED_FIELDS_FOR_ADS = [
  'proprietorName',
  'operatingHours',
  'serviceCoverageAreas',
  'inspectionAndVisitingCharges',
  'repairWarrantyTerms',
  'serviceDeliveryModel'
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
    return 'Address confirmed upon enquiry';
  }
  return `${b.registeredAddress}, ${b.cityState} - ${b.pinCode}, ${b.country || 'India'}`;
}

function computeBaseUrl(b) {
  if (isPending(b.finalDomain) || String(b.finalDomain).includes('.invalid')) {
    return '';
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

function buildIndexJsonLd(b, baseUrl, indexingEnabled) {
  const org = {
    '@type': 'Organization',
    name: b.tradingName,
    telephone: b.phoneDisplay,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: b.phoneDisplay,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['en', 'hi']
    }
  };
  if (baseUrl) org.url = `${baseUrl}/`;
  if (!isPending(b.legalEnterpriseName)) org.legalName = b.legalEnterpriseName;
  if (!isPending(b.officialEmail)) org.email = b.officialEmail;

  const website = {
    '@type': 'WebSite',
    name: b.tradingName
  };
  if (baseUrl) website.url = `${baseUrl}/`;

  const graph = [
    org,
    website,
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

  if (indexingEnabled && baseUrl && !isPending(b.registeredAddress) && !isPending(b.cityState) && !isPending(b.pinCode)) {
    const localBusiness = {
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
      }
    };
    if (!isPending(b.serviceCoverageAreas)) {
      localBusiness.areaServed = b.serviceCoverageAreas;
    }
    graph.push(localBusiness);
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

function buildServicesJsonLd(baseUrl) {
  const prefix = baseUrl ? `${baseUrl}/services.html` : 'services.html';
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Doorstep Appliances Repair Services',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'AC Repair and Service', url: `${prefix}#ac-repair` },
      { '@type': 'ListItem', position: 2, name: 'Refrigerator Repair', url: `${prefix}#refrigerator-repair` },
      { '@type': 'ListItem', position: 3, name: 'Washing Machine Repair', url: `${prefix}#washing-machine-repair` },
      { '@type': 'ListItem', position: 4, name: 'Microwave Repair', url: `${prefix}#microwave-repair` },
      { '@type': 'ListItem', position: 5, name: 'LED and LCD TV Repair', url: `${prefix}#tv-repair` },
      { '@type': 'ListItem', position: 6, name: 'Geyser Repair', url: `${prefix}#geyser-repair` },
      { '@type': 'ListItem', position: 7, name: 'Kitchen Appliance Repair', url: `${prefix}#kitchen-appliance-repair` },
      { '@type': 'ListItem', position: 8, name: 'RO Water Purifier Repair', url: `${prefix}#ro-repair` },
      { '@type': 'ListItem', position: 9, name: 'Kitchen Chimney Repair', url: `${prefix}#chimney-repair` }
    ]
  }, null, 2);
}

function buildPageJsonLd(type, name, b, fullPageUrl) {
  const obj = {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    mainEntity: {
      '@type': 'Organization',
      name: b.tradingName,
      telephone: b.phoneDisplay
    }
  };
  if (fullPageUrl) obj.url = fullPageUrl;
  return JSON.stringify(obj, null, 2);
}

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('Error: business.config.json not found.');
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const b = config.business || {};
  const indexingEnabled = Boolean(config.indexingEnabled);

  const rawConfigText = JSON.stringify(config);
  if (/\bgstin?\b/i.test(rawConfigText)) {
    console.error('Policy Error: GST/GSTIN fields must never appear in business.config.json.');
    process.exit(1);
  }

  if (VERIFY_PRODUCTION || VERIFY_ADS || indexingEnabled) {
    const missing = REQUIRED_FIELDS_FOR_PRODUCTION.filter((key) => isPending(b[key]));
    if (!indexingEnabled) {
      missing.push('indexingEnabled (must be true for production)');
    }
    if (!isPending(b.finalDomain) && (!String(b.finalDomain).startsWith('https://') || String(b.finalDomain).includes('.invalid'))) {
      missing.push('finalDomain (must be a valid https:// domain)');
    }
    if (missing.length > 0) {
      console.error('Production readiness check FAILED. Incomplete fields:');
      missing.forEach((m) => console.error(`  - ${m}`));
      process.exit(1);
    }

    const adsPending = RECOMMENDED_FIELDS_FOR_ADS.filter((key) => isPending(b[key]));
    if (VERIFY_ADS && adsPending.length > 0) {
      console.error('Google Ads verification check FAILED. Confirm these business policy fields first:');
      adsPending.forEach((m) => console.error(`  - ${m}`));
      process.exit(1);
    }
  }

  const baseUrl = computeBaseUrl(b);
  const fullAddress = computeFullAddress(b);

  const valueMap = {
    legalEnterpriseName: isPending(b.legalEnterpriseName) ? 'Doorstep Appliances Repair' : b.legalEnterpriseName,
    proprietorName: isPending(b.proprietorName) ? '' : b.proprietorName,
    udyamRegistrationNumber: isPending(b.udyamRegistrationNumber) ? '' : b.udyamRegistrationNumber,
    fullAddress,
    officialEmail: isPending(b.officialEmail) ? '' : b.officialEmail,
    operatingHours: isPending(b.operatingHours) ? 'Confirmed upon enquiry' : b.operatingHours,
    serviceCoverageAreas: isPending(b.serviceCoverageAreas) ? 'Confirmed upon enquiry' : b.serviceCoverageAreas,
    inspectionAndVisitingCharges: isPending(b.inspectionAndVisitingCharges)
      ? 'Communicated clearly in INR before a visit is confirmed'
      : b.inspectionAndVisitingCharges,
    repairWarrantyTerms: isPending(b.repairWarrantyTerms)
      ? 'Any applicable workmanship or spare-part warranty terms are communicated prior to repair and noted on the service receipt'
      : b.repairWarrantyTerms,
    serviceDeliveryModel: isPending(b.serviceDeliveryModel)
      ? 'Direct coordination via phone (+91 9580659559), with technician assignment and receipt details confirmed upon booking'
      : b.serviceDeliveryModel,
    policyEffectiveDate: isPending(b.policyEffectiveDate) ? '' : b.policyEffectiveDate
  };

  for (const fileName of ALL_HTML) {
    const filePath = path.join(ROOT, fileName);
    if (!fs.existsSync(filePath)) continue;

    let html = fs.readFileSync(filePath, 'utf8');

    // Sync body attribute
    html = html.replace(
      /<body[^>]*>/i,
      `<body data-whatsapp-available="${b.whatsappAvailable ? 'true' : 'false'}">`
    );

    // Sync robots meta (keep thank-you and 404 non-indexable always)
    if (fileName !== '404.html' && fileName !== 'thank-you.html') {
      const robotsContent = indexingEnabled ? 'index, follow' : 'noindex, nofollow';
      html = html.replace(
        /<meta name="robots" content="[^"]*" data-robots-meta>/i,
        `<meta name="robots" content="${robotsContent}" data-robots-meta>`
      );
    }

    // Sync canonical, og:url, and og:image
    const pageRel = fileName === 'index.html' ? '/' : `/${fileName}`;
    const fullPageUrl = baseUrl ? `${baseUrl}${pageRel}` : '';

    html = html.replace(
      /(?:<link rel="canonical" href="[^"]*" data-canonical>|<!--\s*CANONICAL_SLOT\s*-->)/i,
      fullPageUrl ? `<link rel="canonical" href="${escapeHtml(fullPageUrl)}" data-canonical>` : '<!-- CANONICAL_SLOT -->'
    );
    html = html.replace(
      /(?:<meta property="og:url" content="[^"]*" data-og-url>|<!--\s*OG_URL_SLOT\s*-->)/i,
      fullPageUrl ? `<meta property="og:url" content="${escapeHtml(fullPageUrl)}" data-og-url>` : '<!-- OG_URL_SLOT -->'
    );
    if (baseUrl) {
      html = html.replace(
        /<meta property="og:image" content="(?:https?:\/\/[^/]+\/)?(assets\/images\/[^"]+)">/i,
        `<meta property="og:image" content="${escapeHtml(baseUrl)}/$1">`
      );
    }

    // Sync [data-config="..."] spans
    html = html.replace(
      /(<span\b[^>]*data-config="([^"]+)"[^>]*>)[\s\S]*?(<\/span>)/gi,
      (match, open, key, close) => {
        if (!(key in valueMap)) return match;
        const val = valueMap[key];
        if (key === 'officialEmail' && val) {
          const safeEmail = escapeHtml(val);
          return `${open}<a href="mailto:${safeEmail}">${safeEmail}</a>${close}`;
        }
        return `${open}${escapeHtml(val)}${close}`;
      }
    );

    // Toggle conditional blocks
    html = html.replace(/<span\b[^>]*data-top-hours[^>]*>/gi, (tag) => toggleHiddenAttr(tag, isPending(b.operatingHours)));
    html = html.replace(/<a\b[^>]*data-whatsapp-control[^>]*>/gi, (tag) => toggleHiddenAttr(tag, !b.whatsappAvailable));

    // Toggle data-hide-if-pending="key"
    html = html.replace(/<([a-z0-9]+)\b([^>]*data-hide-if-pending="([^"]+)"[^>]*)>/gi, (match, tagName, attrs, key) => {
      return toggleHiddenAttr(match, isPending(b[key]));
    });

    // Optional Google Maps embed on contact.html
    if (fileName === 'contact.html') {
      const hasMap = !isPending(b.googleMapsEmbedUrl);
      html = html.replace(/<div\b[^>]*data-map-container[^>]*>[\s\S]*?<\/div>/i, () => {
        if (!hasMap) {
          return '<div class="contact-card" data-map-container hidden></div>';
        }
        return `<div class="contact-card" data-map-container>\n            <h3>Business Location Map</h3>\n            <iframe src="${escapeHtml(b.googleMapsEmbedUrl)}" width="100%" height="260" style="border:0; border-radius: 8px;" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Doorstep Appliances Repair Map"></iframe>\n          </div>`;
      });
    }

    // Sync JSON-LD
    if (fileName === 'index.html') {
      const jsonLd = buildIndexJsonLd(b, baseUrl, indexingEnabled);
      html = html.replace(
        /<script type="application\/ld\+json" data-schema="site">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json" data-schema="site">\n${jsonLd.split('\n').map((l) => `  ${l}`).join('\n')}\n  </script>`
      );
    } else if (fileName === 'services.html') {
      const jsonLd = buildServicesJsonLd(baseUrl);
      html = html.replace(
        /<script type="application\/ld\+json" data-schema="services">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json" data-schema="services">\n${jsonLd.split('\n').map((l) => `  ${l}`).join('\n')}\n  </script>`
      );
    } else if (fileName === 'about.html') {
      const jsonLd = buildPageJsonLd('AboutPage', 'About Doorstep Appliances Repair', b, fullPageUrl);
      html = html.replace(
        /<script type="application\/ld\+json" data-schema="about">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json" data-schema="about">\n${jsonLd.split('\n').map((l) => `  ${l}`).join('\n')}\n  </script>`
      );
    } else if (fileName === 'contact.html') {
      const jsonLd = buildPageJsonLd('ContactPage', 'Contact Doorstep Appliances Repair', b, fullPageUrl);
      html = html.replace(
        /<script type="application\/ld\+json" data-schema="contact">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json" data-schema="contact">\n${jsonLd.split('\n').map((l) => `  ${l}`).join('\n')}\n  </script>`
      );
    }

    if (/\bgstin?\b/i.test(html)) {
      console.error(`Policy Error: Forbidden GST reference detected in ${fileName}`);
      process.exit(1);
    }

    fs.writeFileSync(filePath, html, 'utf8');
  }

  // Sync robots.txt
  const robotsTxt = indexingEnabled && baseUrl
    ? `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    : `# Search indexing remains disabled until finalDomain and indexingEnabled are configured in business.config.json.\nUser-agent: *\nDisallow: /\n`;
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

  // Sync sitemap.xml
  const sitemapBase = baseUrl || 'https://example.com';
  const urlEntries = PUBLIC_PAGES.map((file) => {
    const loc = file === 'index.html' ? `${sitemapBase}/` : `${sitemapBase}/${file}`;
    const priority = file === 'index.html' ? '1.0' : file === 'services.html' ? '0.9' : (file === 'about.html' || file === 'contact.html') ? '0.8' : '0.4';
    const changefreq = priority === '0.4' ? 'yearly' : 'monthly';
    return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  }).join('\n');
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`Synced configuration across ${ALL_HTML.length} HTML files, robots.txt, and sitemap.xml (indexingEnabled=${indexingEnabled}, baseUrl=${baseUrl || 'unset'}, whatsappAvailable=${Boolean(b.whatsappAvailable)}).`);
}

main();
