import type { Metadata } from 'next'

// Central rules for <title>, meta description and Open Graph tags, so every page
// stays inside the lengths the SEORCE audit enforces:
//   title 52-60 characters, description 122-160 characters.
// (The audit flags titles shorter than ~51 and descriptions of 120 or fewer.)

export const SITE_NAME = 'India Israel Centre'
const TITLE_MIN = 52
const TITLE_MAX = 60
const DESC_MIN = 122
const DESC_MAX = 160

const DEFAULT_DESCRIPTION =
  'An independent forum for rigorous academic inquiry, policy engagement and public dissemination on the India-Israel bilateral relationship.'
const DESCRIPTION_PAD =
  ' Published by the India Israel Centre, an independent forum for academic dialogue and policy research on India-Israel relations.'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://indiaisraelcentre.org').replace(/\/+$/, '')
export const ORG_ID = `${SITE_URL}/#organization`
export const DEFAULT_OG_IMAGE = '/logo/iic_logo_navy.png'

/** Absolute URL for a site path, with no trailing slash (the form the site serves). */
export function absoluteUrl(path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`
  const clean = p.replace(/\/+$/, '')
  return clean ? `${SITE_URL}${clean}` : SITE_URL
}

/** `value` when it is a string of at least `min` characters, otherwise `fallback`. */
export function atLeast(value: unknown, fallback: string, min = 20): string {
  const v = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
  return v.length >= min ? v : fallback
}

/**
 * Splits a long heading at its first natural break (": ", " | ", " – "…) so the
 * main part reads as an H1 and the rest as a subtitle. Short or unsplittable
 * headings come back whole.
 */
export function splitHeading(
  title: string,
  max = 60,
  min = 20,
  wordBreak = true,
): { main: string; sub?: string } {
  const t = title.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return { main: t }
  for (const sep of [': ', ' | ', ' \u2013 ', ' \u2014 ', ' - ', '? ']) {
    const i = t.indexOf(sep)
    if (i < 0) continue
    const main = t.slice(0, i + (sep === '? ' ? 1 : 0)).trim()
    const sub = t.slice(i + sep.length).trim()
    if (main.length >= min && main.length <= max && sub) return { main, sub }
  }
  if (!wordBreak) return { main: t }
  // No natural break: cut before a connecting word, else at the last space that fits.
  const window = t.slice(0, max + 1)
  let cut = -1
  for (const m of window.matchAll(/ (and|&|in|of|with|for|to|among|on|from|as|while|that) /gi)) {
    if (m.index !== undefined && m.index >= min) cut = m.index
  }
  if (cut < 0) cut = window.lastIndexOf(' ')
  if (cut < min) return { main: t }
  return { main: t.slice(0, cut).trim(), sub: t.slice(cut).trim() }
}

/** Appended to short titles, shortest first, until the title is long enough. */
const TAGLINES = [
  ' – Policy Research',
  ' – India-Israel Relations',
  ' – India-Israel Policy Research',
  ' – Independent India-Israel Policy Research',
]

/**
 * Plain text from a string or a Payload (Lexical) rich-text value.
 * Anything else -> ''. Never throws, so metadata can't crash a page.
 */
export function plainText(value: unknown): string {
  if (typeof value === 'string') return value
  const parts: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as { text?: unknown; children?: unknown; root?: unknown }
    if (typeof n.text === 'string') parts.push(n.text)
    if (Array.isArray(n.children)) n.children.forEach(walk)
    if (n.root) walk(n.root)
    // paragraph boundary
    if (Array.isArray(n.children) && parts.length && !/\s$/.test(parts[parts.length - 1])) parts.push(' ')
  }
  walk(value)
  return parts.join('').replace(/\s+/g, ' ').trim()
}

/** Cut to at most `max` characters, at a word boundary where that keeps >= `min`. */
function clip(text: string, max: number, min = 0): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  const base = space >= min - 1 && space > max * 0.6 ? cut.slice(0, space) : cut
  return base.replace(/[\s,;:–—-]+$/, '') + '…'
}

/**
 * The full <title> text, 52-60 characters.
 * Prefers "<base> | India Israel Centre"; when that is too short it adds the
 * qualifier (a role, content type…) and then a short tagline; when too long it
 * drops the site name and, last, shortens the base.
 */
export function seoTitle(base: string, qualifier?: string): string {
  const full = base.replace(/\s+/g, ' ').trim()
  // A long page name is cut at its natural break, not mid-word with an ellipsis.
  const t = full.length > TITLE_MAX ? splitHeading(full, TITLE_MAX, 8, false).main : full
  const q = qualifier?.replace(/\s+/g, ' ').trim()
  const suffix = ` | ${SITE_NAME}`

  const forms = (tag: string) => [
    `${t}${suffix}${tag}`,
    q ? `${t} – ${q}${suffix}${tag}` : '',
    q ? `${t} – ${q}${tag}` : '',
    tag ? `${t}${tag}` : t,
  ]
  const candidates = ['', ...TAGLINES].flatMap(forms).filter(Boolean)

  const fits = candidates.find((c) => c.length >= TITLE_MIN && c.length <= TITLE_MAX)
  // A title that would repeat the page heading word for word gets a short brand tag.
  if (fits === full && full.length + 6 <= TITLE_MAX) return `${full} | IIC`
  if (fits) return fits
  if (t.length > TITLE_MAX) return clip(t, TITLE_MAX, TITLE_MIN)
  // Nothing lands in range: use the longest candidate that is not too long.
  const under = candidates.filter((c) => c.length <= TITLE_MAX).sort((a, b) => b.length - a.length)
  return under[0] ?? clip(t, TITLE_MAX, TITLE_MIN)
}

/** A meta description of 122-160 characters, from `text` (string or rich text) or `fallback`. */
export function seoDescription(text?: unknown, fallback?: string): string {
  const clean = (s: string) =>
    s
      .replace(/https?:\/\/\S+/g, '') // links read badly in a snippet
      .replace(/\s+/g, ' ')
      .trim()

  let d = clean(plainText(text))
  if (!d) d = clean(fallback ?? '') || DEFAULT_DESCRIPTION
  if (d.length < DESC_MIN) {
    d = (/[.!?…]$/.test(d) ? d : d + '.') + DESCRIPTION_PAD
  }
  return clip(d, DESC_MAX, DESC_MIN)
}

type OgType = 'website' | 'article' | 'video.other' | 'profile'

interface PageMetaInput {
  /** Page name, without the site suffix. */
  title: string
  /** Added to short titles, e.g. a role or content type. */
  qualifier?: string
  /** Use this exact <title> instead of building one from `title`. */
  absoluteTitle?: string
  /** A string or rich-text value. */
  description?: unknown
  /** Used when `description` is empty. */
  fallbackDescription?: string
  type?: OgType
  /** Extra Open Graph fields, e.g. publishedTime / authors for articles. */
  openGraph?: { publishedTime?: string; modifiedTime?: string; authors?: string[]; section?: string; tags?: string[] }
  /** Site path of this page (e.g. "/forum/archive"); sets the canonical URL. */
  path?: string
  /** Social-share image: a site path or absolute URL. */
  image?: string
}

/** title + description + Open Graph + Twitter, all consistent and within limits. */
export function pageMeta(input: PageMetaInput): Metadata {
  const title = input.absoluteTitle ?? seoTitle(input.title, input.qualifier)
  const description = seoDescription(input.description, input.fallbackDescription)
  const url = input.path !== undefined ? absoluteUrl(input.path) : undefined
  // Pages without their own photo get a generated card carrying the page title.
  const generated = `/og?title=${encodeURIComponent(input.title.replace(/\s+/g, ' ').trim().slice(0, 120))}${
    input.qualifier ? `&label=${encodeURIComponent(input.qualifier)}` : ''
  }`
  const image = input.image || generated
  const imageEntry = input.image
    ? { url: image, alt: input.title.slice(0, 110) }
    : { url: image, width: 1200, height: 630, alt: input.title.slice(0, 110) }
  return {
    title: { absolute: title },
    description,
    ...(url && { alternates: { canonical: url, types: { 'application/rss+xml': '/feed.xml' } } }),
    openGraph: {
      type: input.type ?? 'website',
      siteName: SITE_NAME,
      locale: 'en_IN',
      title,
      description,
      ...(url && { url }),
      images: [imageEntry],
      ...input.openGraph,
    } as Metadata['openGraph'],
    twitter: {
      card: 'summary_large_image',
      site: '@IndIsraelCentre',
      creator: '@IndIsraelCentre',
      title,
      description,
      images: [{ url: image, alt: input.title.slice(0, 110) }],
    },
  }
}

type ArticleKind = 'Article' | 'OpinionNewsArticle' | 'ScholarlyArticle'

/** schema.org article for a publication page, tied to the Centre as publisher. */
export function articleJsonLd(input: {
  type: ArticleKind
  title: string
  description?: unknown
  path: string
  datePublished?: string
  dateModified?: string
  authors?: { name: string }[]
  image?: string
  keywords?: string
  /** A DOI or other persistent identifier URL. */
  doi?: string
}) {
  const url = absoluteUrl(input.path)
  const description = plainText(input.description).replace(/\s+/g, ' ').trim()
  return {
    '@context': 'https://schema.org',
    '@type': input.type,
    '@id': `${url}#article`,
    headline: input.title.replace(/\s+/g, ' ').trim().slice(0, 110),
    ...(description && { description: description.slice(0, 300) }),
    ...(input.datePublished && { datePublished: input.datePublished, dateModified: input.dateModified ?? input.datePublished }),
    author: (input.authors ?? []).map((a) => ({ '@type': 'Person', name: a.name })),
    publisher: { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'en',
    isAccessibleForFree: true,
    image: input.image ?? absoluteUrl(DEFAULT_OG_IMAGE),
    hasPart: { '@type': 'WebPageElement', isAccessibleForFree: true, cssSelector: 'article' },
    ...(input.keywords && { keywords: input.keywords }),
    ...(input.doi && { sameAs: input.doi }),
  }
}

/** FAQPage structured data. Only use with questions that are shown on the page as visible text. */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  }
}

type PageKind = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage'

/** schema.org description of a page, tied to the Centre and the website, for AI and search engines. */
export function webPageJsonLd(input: { type?: PageKind; path: string; name?: string; description?: string }) {
  const url = absoluteUrl(input.path)
  return {
    '@context': 'https://schema.org',
    '@type': input.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    ...(input.name && { name: input.name }),
    ...(input.description && { description: input.description }),
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website` },
    about: { '@type': 'Organization', '@id': ORG_ID },
    publisher: { '@type': 'Organization', '@id': ORG_ID },
  }
}
