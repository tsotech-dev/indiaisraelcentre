import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

// A branded 1200x630 share card for any page: /og?title=...&label=...
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const title = (searchParams.get('title') || 'India Israel Centre').replace(/\s+/g, ' ').trim().slice(0, 120)
  const label = (searchParams.get('label') || 'Independent India-Israel policy research').slice(0, 60)
  const size = title.length > 80 ? 52 : title.length > 50 ? 62 : 74

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '70px 80px',
          background: 'linear-gradient(135deg, #0B1B33 0%, #003D7A 100%)',
          color: 'white',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: '#FF9933' }}>
          {label}
        </div>
        <div style={{ display: 'flex', fontSize: size, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 30 }}>
          <span style={{ display: 'flex' }}>India Israel Centre</span>
          <span style={{ display: 'flex', color: '#9FB4D0', fontSize: 26 }}>indiaisraelcentre.org</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' } },
  )
}
