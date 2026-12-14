import { NextResponse } from 'next/server'
import { getAllVideos } from '@/lib/payload'

// Every video page: those added in the admin plus uploads on the YouTube channel.
export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://indiaisraelcentre.org'

  let entries: string[] = []

  try {
    const videos = await getAllVideos()
    entries = videos.map((v) => {
      const d = v.date ? new Date(v.date) : null
      const lastmod = d && !Number.isNaN(d.getTime()) ? `<lastmod>${d.toISOString().split('T')[0]}</lastmod>` : ''
      return `<url><loc>${base}/watch/${v.slug.toLowerCase()}</loc>${lastmod}<changefreq>yearly</changefreq><priority>0.6</priority></url>`
    })
  } catch {
    // Empty sitemap if the video sources are unavailable
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`

  return new NextResponse(xml, {
    headers: { 'Content-Type': 'application/xml' },
  })
}
