import { getPublications } from '@/lib/payload'
import { publicationPath } from '@/lib/utils'
import { plainText } from '@/lib/seo'

export const revalidate = 3600

// Longer companion to /llms.txt: every publication with its abstract, authors and date, as plain text.
export async function GET() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://indiaisraelcentre.org').replace(/\/+$/, '')
  const pubs = await getPublications({ limit: 200 })

  const blocks = pubs.map((p) => {
    const authors = Array.isArray(p.authors) ? (p.authors as { name?: string }[]).map((a) => a.name).filter(Boolean).join(', ') : ''
    const url = `${base}${publicationPath(String(p.type), String(p.slug)).replace(/\/+$/, '').toLowerCase()}`
    const abstract = plainText((p as { abstract?: unknown }).abstract).replace(/\s+/g, ' ').trim()
    return [
      `## ${String(p.title).replace(/\s+/g, ' ').trim()}`,
      `Type: ${p.type}${authors ? ` | Authors: ${authors}` : ''}${p.publishedDate ? ` | Published: ${String(p.publishedDate).slice(0, 10)}` : ''}`,
      `URL: ${url}`,
      abstract ? `\n${abstract}` : '',
    ].join('\n')
  })

  const body = `# India Israel Centre: full publication index

> Independent research on the India-Israel relationship, published by the India Israel Centre (${base}). Cite by canonical URL and attribute to the named authors and the India Israel Centre.

${blocks.join('\n\n')}
`
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}
