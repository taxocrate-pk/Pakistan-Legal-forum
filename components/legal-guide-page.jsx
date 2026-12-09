import Link from 'next/link'
import { ArrowUpRight, MapPin, MessageCircle } from 'lucide-react'
import { ConsultationBand, SiteFooter, SiteHeader } from '@/components/site-shell'
import { site, specialistResources } from '@/lib/site-data'

// Official government, court and bar council sources are always linked; other sources beyond the first stay plain text.
const OFFICIAL_SOURCE_HOST = /(\.gov\.pk|\.gos\.pk|\.gov|\.gov\.uk|\.gc\.ca|\.int)$|(^|\.)canada\.ca$|barcouncil\.(org|com)$/
const UNAVAILABLE_SOURCE_URLS = new Set(['https://fja.gov.pk/symposium2024/laws_publications/women_laws_list.pdf'])

function isOfficialSource(url = '') {
  if (UNAVAILABLE_SOURCE_URLS.has(url)) return false
  try {
    return OFFICIAL_SOURCE_HOST.test(new URL(url).hostname.toLowerCase())
  } catch {
    return false
  }
}

function idFromTitle(value = '') {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function cleanPhone(phone = '') {
  return phone.replace(/\D/g, '').replace(/^0/, '92')
}

// SEO DNA 2.07D (D9, D10): short office labels and contact hours. Rendered only
// for guides that opt in with `dna207d: true`, so unrefined (protected) pages
// keep their current output until the owner approves a site-wide rollout.
export const dnaOffices = [
  { label: 'Head Office', city: 'Main Jami Commercial, Phase 7, DHA, Karachi' },
  { label: 'Branches', city: 'Islamabad, Lahore, Hyderabad, Faisalabad (by appointment)' },
]

function OfficeStrip({ guide }) {
  const phone = site.phones.karachi
  return (
    <section className="kb-office-strip" aria-label="Offices and consultation">
      <div className="container kb-office-grid">
        <div className="kb-office-list">
          <p className="kb-office-kicker">Offices and consultation</p>
          <ul>{dnaOffices.map((office) => <li key={office.label}><MapPin size={14} /> <span>{office.label}, {office.city}</span></li>)}</ul>
        </div>
        <div className="kb-office-actions">
          <a className="button button-gold" href={`https://wa.me/${cleanPhone(phone)}`}><MessageCircle size={16} /> {guide.whatsappLabel || 'Ask on WhatsApp'}</a>
          <a className="kb-office-call" href={`https://wa.me/${String(cleanPhone(phone)).replace(/\D/g, "").replace(/^0/, "92")}`}><MessageCircle size={14} /> WhatsApp {phone}</a>
          <span className="kb-office-hours"><MessageCircle size={14} /> WhatsApp only — messages answered 7 days a week</span>
        </div>
      </div>
    </section>
  )
}

function GuideFigure({ image }) {
  if (!image) return null
  return (
    <figure className="kb-figure">
      <img src={image.src} alt={image.alt} width="1200" height="800" loading="lazy" decoding="async" />
    </figure>
  )
}

function JsonLd({ guide }) {
  const url = `${site.url}/${guide.slug}/`
  const logoUrl = `${site.url}/icon.svg`
  const imageUrl = guide.images?.length ? `${site.url}${guide.images[0].src}` : `${site.url}/paklegal-court.png`
  const organization = {
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    logo: { '@type': 'ImageObject', url: logoUrl },
    email: site.email,
    ...(guide.dna207d ? { telephone: '+92-316-6644789', openingHours: 'Mo-Su 10:00-22:00' } : {}),
  }
  // Owner designation (9 Dec 2026): used in the credit block, bylines and JSON-LD.
  const mohsin = /Syed Mohsin Ali Shah/.test(guide.credit?.reviewedBy || '')
    ? {
        '@type': 'Person',
        '@id': `${site.url}/#syed-mohsin-ali-shah`,
        name: 'Syed Mohsin Ali Shah',
        jobTitle: 'Senior Taxation & Corporate Consulting Lawyer',
        sameAs: ['https://caselaw.shc.gov.pk/caselaw/view-file/MjYxNzk2Y2Ztcy1kYzgz'],
      }
    : null
  const graph = [
    organization,
    ...(mohsin ? [mohsin] : []),
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: guide.h1,
      description: guide.description,
      image: [imageUrl],
      dateModified: guide.reviewed,
      datePublished: guide.published || guide.reviewed,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url, ...(mohsin ? { reviewedBy: { '@id': mohsin['@id'] } } : {}) },
      author: { '@id': `${site.url}/#organization` },
      publisher: { '@id': `${site.url}/#organization` },
      inLanguage: 'en-PK',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
        { '@type': 'ListItem', position: 2, name: guide.category, item: `${site.url}/${guide.categorySlug || 'blogs'}/` },
        { '@type': 'ListItem', position: 3, name: guide.h1, item: url },
      ],
    },
  ]
  if (guide.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    })
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }} />
}

export default function LegalGuidePage({ guide }) {
  return (
    <>
      <JsonLd guide={guide} />
      <SiteHeader interior />
      <main>
        <section className="kb-hero">
          <div className="container">
            <div className="kb-breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{guide.category}</span><span>/</span><span>{guide.shortTitle || guide.h1}</span></div>
            <p className="eyebrow">{guide.eyebrow || guide.category}</p>
            <h1>{guide.h1}</h1>
            {guide.dek && <p className="kb-dek">{guide.dek}</p>}
            {guide.heroH2 && <h2 className="kb-hero-h2">{guide.heroH2}</h2>}
            {guide.heroOffice && <p className="kb-hero-office"><strong>{guide.heroOffice.label}:</strong> {guide.heroOffice.address}. <em>Meetings by appointment — please WhatsApp first.</em></p>}
            {!guide.dna207d && <div className="kb-hero-actions"><a className="button button-gold" href="https://wa.me/923166644789" target="_blank" rel="noopener">WhatsApp 0316-6644789</a></div>}
            {guide.dna207d && <div className="kb-hero-actions"><a className="button button-gold" href={`https://wa.me/${cleanPhone(site.phones.karachi)}`}><MessageCircle size={16} /> {guide.whatsappLabel || 'Ask on WhatsApp'}</a></div>}
            <div className="kb-meta"><span>Guide reviewed: {guide.reviewedLabel}</span><span>Pakistan legal information</span><span>Official-source checks included</span></div>
          </div>
        </section>

        {guide.dna207d && <OfficeStrip guide={guide} />}

        <div className="container kb-layout">
          <article className="kb-article">
            {guide.summary && <div className="kb-summary">{(guide.dna207d || guide.headingFix) ? <h2 className="kb-summary-h2" id="executive-summary">{guide.summaryTitle || 'Executive Summary'}</h2> : <strong>{guide.summaryTitle || 'Key legal position'}</strong>}{Array.isArray(guide.summary) ? guide.summary.map((paragraph, index) => <p key={`summary-${index}`}>{paragraph}</p>) : <p>{guide.summary}</p>}</div>}
            {guide.scope && <aside className="kb-note kb-scope"><strong>{guide.scope.title}: </strong>{guide.scope.text} <a href={guide.scope.href} target="_blank" rel="noopener">{guide.scope.linkLabel}</a>.</aside>}
            <GuideFigure image={guide.images?.[0]} />
            {(guide.dna207d || guide.headingFix) && guide.introTitle
              ? <section id={idFromTitle(guide.introTitle)}><h2>{guide.introTitle}</h2>{guide.intro?.map((paragraph, index) => <p key={`intro-${index}`}>{paragraph}</p>)}</section>
              : guide.intro?.map((paragraph, index) => <p key={`intro-${index}`}>{paragraph}</p>)}

            {guide.bodyHtml && <div className="kb-body" dangerouslySetInnerHTML={{ __html: guide.bodyHtml }} />}

            {guide.sections.map((section, sectionIndex) => {
              const sectionId = idFromTitle(section.title)
              const extraImages = guide.images?.slice(1) || []
              const slotIndexes = [Math.floor(guide.sections.length * 0.35), Math.max(Math.floor(guide.sections.length * 0.7), Math.floor(guide.sections.length * 0.35) + 1)]
              const figure = extraImages[slotIndexes.indexOf(sectionIndex)] || null
              return (
                <section key={section.title} id={sectionId}>
                  <h2>{section.title}</h2>
                  <GuideFigure image={figure} />
                  {section.lead && <p><strong>{section.lead}</strong></p>}
                  {section.paragraphs?.map((paragraph, index) => <p key={`${sectionId}-p-${index}`}>{paragraph}</p>)}
                  {section.subsections?.map((sub) => (
                    <div key={sub.title}>
                      <h3>{sub.title}</h3>
                      {sub.paragraphs?.map((paragraph, index) => <p key={`${idFromTitle(sub.title)}-${index}`}>{paragraph}</p>)}
                      {sub.items && <ul>{sub.items.map((item) => <li key={item}>{item}</li>)}</ul>}
                    </div>
                  ))}
                  {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
                  {section.table && (
                    <div className="kb-table-wrap"><table className="kb-table"><thead><tr>{section.table.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{section.table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>)}</tr>)}</tbody></table></div>
                  )}
                  {section.note && <div className="kb-note"><strong>Practical note: </strong>{section.note}</div>}
                </section>
              )
            })}

            {guide.faqs?.length > 0 && <section className="kb-faq" id="frequently-asked-questions"><h2>Frequently Asked Questions</h2>{guide.faqs.map((faq) => <div className="kb-faq-item" key={faq.q}><h3>{faq.q}</h3><p>{faq.a}</p></div>)}</section>}

            {guide.sources?.length > 0 && <section className="kb-sources" id="official-sources"><h2>Official Sources and Further Reading</h2><p>Legal procedures change through statutes, rules, notifications and administrative practice. Check the current official source before acting on a time-sensitive requirement.</p><div className="kb-source-list">{guide.sources.map((source, i) => i === 0 || isOfficialSource(source.url) ? <a href={source.url} key={`${source.url}-${i}`} target="_blank" rel="noreferrer"><span>{source.label}</span><ArrowUpRight size={14} /></a> : <div className="kb-source-text" key={`${source.url}-${i}`}><span>{source.label}</span></div>)}</div></section>}

            {guide.recommended?.length > 0 && <section className="kb-sources" id="recommended-legal-help"><h2>{guide.recommendedTitle || 'Recommended Legal Help'}</h2>{guide.recommendedIntro && <p>{guide.recommendedIntro}</p>}<div className="kb-source-list">{guide.recommended.map((item) => <div className="kb-source-text" key={item.url}><span>{item.label}</span></div>)}</div></section>}

            {guide.credit && <p className="kb-credit"><strong>Reviewed by:</strong> {guide.credit.reviewedBy}<br /><strong>Published by:</strong> {guide.credit.publishedBy}<br /><strong>Last updated:</strong> {guide.credit.updated}</p>}

            <p className="kb-disclaimer">This guide provides general legal information for Pakistan. It does not replace advice based on the facts, documents, jurisdiction and current law applicable to an individual matter.</p>
          </article>

          <aside className="kb-sidebar">
            <div className="kb-sticky">
              <div className="kb-toc"><h2>On this page</h2>{guide.toc?.map((item) => <a key={item.id} href={`#${item.id}`}>{item.title}</a>)}{guide.sections.map((section) => <a key={section.title} href={`#${idFromTitle(section.title)}`}>{section.title}</a>)}{guide.faqs?.length > 0 && <a href="#frequently-asked-questions">Frequently Asked Questions</a>}{guide.sources?.length > 0 && <a href="#official-sources">Official Sources</a>}{guide.recommended?.length > 0 && <a href="#recommended-legal-help">Recommended Legal Help</a>}</div>
              <div className="kb-related"><h2>Related PakLegal guides</h2>{guide.related?.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
            </div>
          </aside>
        </div>

        <section className="kb-network"><div className="container kb-network-grid"><div><p className="eyebrow">Specialist network</p><h2>Use the right resource for the legal question.</h2><p>PakLegal is structured as a knowledge base. Where a reader needs deeper specialist material or individual professional assistance, these established legal resources provide subject-focused guidance.</p></div><div className="kb-network-links">{specialistResources.map((resource, i) => i === 0 ? <a className="kb-network-card" key={resource.url} href={resource.url} target="_blank" rel="nofollow noopener"><strong>{resource.name}</strong><span>{resource.description}</span></a> : <div className="kb-network-card" key={resource.url}><strong>{resource.name}</strong><span>{resource.description}</span></div>)}</div></div></section>
        <ConsultationBand />
      </main>
      <SiteFooter dna207d={guide.dna207d} />
    </>
  )
}
