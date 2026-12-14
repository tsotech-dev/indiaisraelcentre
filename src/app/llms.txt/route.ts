import { PILLARS } from '@/lib/pillars'
import { publicationPath } from '@/lib/utils'
import { getAllVideos, getConvenings, getPeople, getPublications } from '@/lib/payload'

// Regenerated at most hourly so assistants always see the latest publications and events.
export const revalidate = 3600

const clean = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim()
const lower = (path: string) => path.replace(/\/+$/, '').toLowerCase()

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://indiaisraelcentre.org'
  const abs = (path: string) => `${base}${lower(path)}`

  const [pubs, convenings, people, videos] = await Promise.all([
    getPublications({ limit: 100 }),
    getConvenings({ limit: 50 }),
    getPeople({ limit: 100 }),
    getAllVideos().catch(() => []),
  ])

  const section = (title: string, lines: string[]) => (lines.length ? `\n## ${title}\n\n${lines.join('\n')}\n` : '')

  const pubLines = (type: string) =>
    pubs
      .filter((p) => p.type === type)
      .map((p) => {
        const summary = clean((p as { abstract?: unknown; summary?: unknown }).abstract ?? (p as { summary?: unknown }).summary)
        return `- [${clean(p.title)}](${abs(publicationPath(String(p.type), String(p.slug)))})${summary ? `: ${summary.slice(0, 200)}` : ''}`
      })

  const body = `# India Israel Centre

> The India Israel Centre is an independent forum for rigorous academic inquiry, policy engagement and public dissemination on the bilateral relationship between India and Israel. It works in academic partnership with the Centre for Israel Studies at O.P. Jindal Global University and is chaired by Professor Khinvraj Jangid.

The Centre publishes papers, policy and issue briefs and commentary across six thematic pillars, convenes scholars and practitioners through the Forum, and publishes recorded convenings and videos. Content is in English. Please cite pages by their canonical URL and attribute research to the India Israel Centre and the named authors.

## Key pages

- [Research](${base}/research): papers, briefs and commentary
- [Forum](${base}/forum): upcoming convenings
- [Forum archive](${base}/forum/archive): past convenings
- [Watch](${base}/watch): videos and recorded convenings
- [About the Centre](${base}/about)
- [Areas of engagement](${base}/about/areas-of-engagement)
- [Strategic objective](${base}/about/strategic-objective)
- [Governance](${base}/about/governance)
- [Academic partners](${base}/about/academic-partners)
- [Write for us](${base}/about/write-for-us)
- [Contact](${base}/about/contact)

## Research pillars

${PILLARS.map((p) => `- [${p.label}](${abs(p.path)}): ${p.shortFraming}`).join('\n')}
${section('Papers', pubLines('paper'))}${section('Briefs', pubLines('brief'))}${section('Commentary', pubLines('commentary'))}${section(
    'Forum convenings',
    convenings.map((c) => `- [${clean(c.title)}](${abs(`/forum/${c.slug}`)})`),
  )}${section(
    'People',
    people.map((p) => `- [${clean(p.name)}](${abs(`/about/people/${p.slug}`)})`),
  )}${section(
    'Videos',
    videos.slice(0, 50).map((v) => `- [${clean(v.title)}](${abs(`/watch/${v.slug}`)})`),
  )}
## Machine-readable

- [XML sitemap index](${base}/sitemap.xml)
- [RSS feed](${base}/feed.xml)
- [Full publication index with abstracts](${base}/llms-full.txt)

## Contact

research@indiaisraelcentre.org
`
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}
