export const revalidate = 300

import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import PublicationCard from '@/components/PublicationCard'
import FormatHero from '@/components/FormatHero'
import Reveal from '@/components/Reveal'
import { Suspense } from 'react'
import FilterBar from '@/components/FilterBar'
import { getPublications, getGlobal } from '@/lib/payload'
import { pillarLabel } from '@/lib/utils'
import ContextBlock from '@/components/ContextBlock'
import PageSchema from '@/components/PageSchema'

export const metadata: Metadata = pageMeta({
  path: '/research/commentary',
  title: "Commentary",
  absoluteTitle: "Commentary on India-Israel Relations | India Israel Centre",
  description: "Timely commentary and essays from the India Israel Centre, offering analysis of developments in the India-Israel relationship.",
});

export default async function CommentaryPage() {
  const [items, c] = await Promise.all([
    getPublications({ type: 'commentary', limit: 60 }),
    getGlobal('research-commentary'),
  ])

  return (
    <>
      <FormatHero
        accent="gold"
        eyebrow="Commentary"
        title="Commentary"
        description={(c?.description as string | undefined) ?? "Short-form analytical writing from the Centre's affiliates. Each piece carries a named byline and reflects the author's view."}
        crumbs={[{ label: 'Research', href: '/research' }, { label: 'Commentary' }]}
      />
      <section className="bg-iic-paper">
        <div className="max-w-7xl mx-auto px-6 py-14">
          <h2 className="sr-only">All commentary</h2>
          <Suspense>
            <FilterBar showFormat={false} showPillar showYear />
          </Suspense>
          {items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((pub, i) => (
                <Reveal key={pub.id} delay={Math.min(i * 60, 400)}>
                  <PublicationCard
                    title={pub.title}
                    slug={pub.slug}
                    type={pub.type}
                    authors={pub.authors}
                    publishedDate={pub.publishedDate}
                    pillarLabel={pillarLabel(pub.pillar)}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-stone-300 rounded-sm p-16 text-center bg-white">
              <div className="font-display text-6xl text-stone-200 mb-4">∅</div>
              <p className="text-stone-500">Commentary will appear here as it is published.</p>
            </div>
          )}
        </div>
      </section>
      <ContextBlock variant="research" />
      <PageSchema path="/research/commentary" type="CollectionPage" />
    </>
  )
}
