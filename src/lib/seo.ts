import type { Metadata } from 'next'

// Central rules for <title>, meta description and Open Graph tags, so every page
// stays inside the lengths search engines and the SEORCE audit expect:
//   title 30-60 characters, description 110-160 characters.

export const SITE_NAME = 'India Israel Centre'
const TITLE_MIN = 30
const TITLE_MAX = 60
const DESC_MIN = 110
const DESC_MAX = 160

const DEFAULT_DESCRIPTION =
  'An independent forum for rigorous academic inquiry, policy engagement and public dissemination on the India-Israel bilateral relationship.'
const DESCRIPTION_PAD =
  ' Published by the India Israel Centre, an independent forum for academic dialogue and policy research on India-Israel relations.'

/** Cut to at most `max` characters at a word boundary, ending in an ellipsis. */
function clip(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  const base = space > max * 0.6 ? cut.slice(0, space) : cut
  return base.replace(/[\s,;:–—-]+$/, '') + '…'
}

/**
 * The full <title> text. Appends the site name, then fits it to 30-60 characters:
 * too long -> drop the suffix / shorten; too short -> add `qualifier`
 * (e.g. "Brief", "Video") and, as a last resort, a generic tagline.
 */
export function seoTitle(base: string, qualifier?: string): string {
  const t = base.replace(/\s+/g, ' ').trim()
  const suffix = ` | ${SITE_NAME}`
  let full = t + suffix

  if (full.length > TITLE_MAX) return clip(t, TITLE_MAX)

  if (full.length < TITLE_MIN && qualifier) {
    const q = `${t} – ${qualifier}${suffix}`
    if (q.length <= TITLE_MAX) full = q
  }
  if (full.length < TITLE_MIN) {
    const q = `${t}${suffix} – India-Israel Relations`
    if (q.length <= TITLE_MAX) full = q
  }
  return full
}

/** A meta description of 110-160 characters, built from `text` (or `fallback`). */
export function seoDescription(text?: string | null, fallback?: string): string {
  const clean = (s: string) =>
    s
      .replace(/https?:\/\/\S+/g, '') // links read badly in a snippet
      .replace(/\s+/g, ' ')
      .trim()

  let d = clean(text ?? '')
  if (!d) d = clean(fallback ?? '') || DEFAULT_DESCRIPTION
  if (d.length < DESC_MIN) {
    d = (/[.!?…]$/.test(d) ? d : d + '.') + DESCRIPTION_PAD
  }
  return clip(d, DESC_MAX)
}

type OgType = 'website' | 'article' | 'video.other' | 'profile'

interface PageMetaInput {
  /** Page name, without the site suffix. */
  title: string
  /** Added to short titles, e.g. a role or content type. */
  qualifier?: string
  /** Use this exact <title> instead of building "<title> | India Israel Centre". */
  absoluteTitle?: string
  description?: string | null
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
