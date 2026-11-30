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
  const t = base.replace(/\s+/g, ' ').trim()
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
  openGraph?: { publishedTime?: string; authors?: string[] }
}

/** title + description + Open Graph + Twitter, all consistent and within limits. */
export function pageMeta(input: PageMetaInput): Metadata {
  const title = input.absoluteTitle ?? seoTitle(input.title, input.qualifier)
  const description = seoDescription(input.description, input.fallbackDescription)
  return {
    title: { absolute: title },
    description,
    openGraph: {
      type: input.type ?? 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      title,
      description,
      ...input.openGraph,
    } as Metadata['openGraph'],
    twitter: { card: 'summary_large_image', title, description },
  }
}
