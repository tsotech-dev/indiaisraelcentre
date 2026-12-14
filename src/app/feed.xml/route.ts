import { getConvenings, getPublications } from '@/lib/payload'
import { publicationPath } from '@/lib/utils'

export const revalidate = 3600

const esc = (v: unknown) =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// RSS feed of publications and convenings: used by readers, aggregators and AI crawlers to find new work.
export async function GET() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://indiaisraelcentre.org').replace(/\/+$/, '')
  const [pubs, convenings] = await Promise.all([getPublications({ limit: 50 }), getConvenings({ limit: 20 })])

  const items = [
    ...pubs.map((p) => ({
      title: String(p.title),
      link: `${base}${publicationPath(String(p.type), String(p.slug)).replace(/\/+$/, '').toLowerCase()}`,
      date: new Date(String(p.publishedDate ?? p.createdAt)),
      desc: String((p as { abstract?: unknown }).abstract ?? ''),
      cat: String(p.type),
    })),
    ...convenings.map((c) => ({
      title: String(c.title),
      link: `${base}/forum/${String(c.slug).toLowerCase()}`,
      date: new Date(String(c.eventDate ?? c.createdAt)),
      desc: `Forum convening held on ${new Date(String(c.eventDate)).toDateString()}.`,
      cat: 'convening',
    })),
  ]
    .filter((i) => !Number.isNaN(i.date.getTime()))
    .sort((a, b) => b.date.getTime() - a.date.getTime())

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>India Israel Centre: research and events</title>
<link>${base}</link>
<description>Papers, briefs, commentary and Forum convenings on the India-Israel relationship.</description>
<language>en</language>
<atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (i) => `<item><title>${esc(i.title)}</title><link>${esc(i.link)}</link><guid isPermaLink="true">${esc(i.link)}</guid><pubDate>${i.date.toUTCString()}</pubDate><category>${esc(i.cat)}</category><description>${esc(i.desc)}</description></item>`,
  )
  .join('\n')}
</channel>
</rss>`
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}
