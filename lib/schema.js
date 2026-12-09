import { site } from '@/lib/site-data'

// Shared JSON-LD nodes so the sitewide schema and every guide's schema agree.
export const organizationId = `${site.url}/#organization`
export const websiteId = `${site.url}/#website`

export function organizationNode() {
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: site.name,
    url: site.url,
    logo: { '@type': 'ImageObject', url: `${site.url}/icon.svg` },
    email: site.email,
    telephone: site.telephoneSchema,
    openingHours: site.contactHoursSchema,
  }
}

// Owner, 9 Dec 2026: WebSite name "Pakistan Legal Forum", and no alternateName.
export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    name: site.name,
    url: `${site.url}/`,
    inLanguage: 'en-PK',
    publisher: { '@id': organizationId },
  }
}

export function sitewideSchema() {
  return { '@context': 'https://schema.org', '@graph': [organizationNode(), websiteNode()] }
}
