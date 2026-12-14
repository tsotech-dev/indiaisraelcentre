export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { pageMeta, splitHeading } from '@/lib/seo'
import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getAllVideos } from "@/lib/payload";
import { pillarLabel, formatDate } from "@/lib/utils";
import PageSchema from '@/components/PageSchema'

const PAGE_SIZE = 12;

export const metadata: Metadata = pageMeta({
  path: '/watch',
  title: "Videos and Recorded Convenings",
  absoluteTitle: "Videos and Recorded Convenings | India Israel Centre",
  description: "Videos from the India Israel Centre: recorded convenings, talks, roundtables and lectures on the India-Israel relationship, from the Centre's YouTube channel.",
});

export default async function WatchPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const allVideos = await getAllVideos();
  const totalPages = Math.max(1, Math.ceil(allVideos.length / PAGE_SIZE));
  const page = Math.min(Math.max(parseInt(pageParam ?? "1", 10) || 1, 1), totalPages);
  const videos = allVideos.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <section className="relative bg-mesh border-b border-stone-200 overflow-hidden">
        <div
          aria-hidden
          className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-15 pointer-events-none"
          style={{
            background: "radial-gradient(circle, #FF671F 0%, transparent 65%)",
          }}
        />
        <div className="relative max-w-5xl mx-auto px-6 pt-12 pb-16">
          <Breadcrumbs crumbs={[{ label: "Watch" }]} />
          <h1 className="font-display text-5xl md:text-6xl font-bold leading-[0.98] tracking-tight text-stone-900">
            Watch: Videos and Recorded Convenings
          </h1>
          <p className="mt-4 text-lg text-stone-500 max-w-xl">
            Recorded convenings, talks, and roundtables from the India Israel
            Centre.
          </p>
        </div>
      </section>

      <section className="bg-iic-paper border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-6 py-16">
          {videos.length === 0 ? (
            <p className="text-stone-400 italic text-sm">
              No videos published yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {videos.map((v, i) => {
                const thumbUrl = v.thumbnailUrl;

                return (
                  <Reveal key={v.id} delay={Math.min(i * 80, 320)}>
                    <Link
                      href={`/watch/${String(v.slug).toLowerCase()}`}
                      className="group block bg-white border border-stone-200 rounded-xl overflow-hidden hover-lift hover:border-iic-navy/30 transition-colors"
                    >
                      <div className="relative aspect-video bg-iic-ink overflow-hidden">
                        {thumbUrl ? (
                          <Image
                            src={thumbUrl}
                            alt={v.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(min-width: 768px) 50vw, 100vw"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <svg
                              className="w-14 h-14 text-white/20"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                            <svg
                              className="w-5 h-5 text-iic-navy ml-1"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-[10px] font-sans font-bold uppercase tracking-[0.18em] text-iic-saffron">
                            {formatDate(v.date)}
                          </span>
                          {v.pillar && (
                            <span className="text-[10px] font-sans uppercase tracking-wider text-stone-400">
                              {pillarLabel(v.pillar)}
                            </span>
                          )}
                        </div>
                        <h2 className="font-display text-lg font-bold text-stone-900 group-hover:text-iic-navy leading-snug transition-colors">
                          {splitHeading(v.title).main}
                        </h2>
                        {splitHeading(v.title).sub && (
                          <p className="text-sm text-stone-600 mt-1">{splitHeading(v.title).sub}</p>
                        )}
                        {v.description && (
                          <p className="text-sm text-stone-500 mt-2 leading-relaxed line-clamp-2">
                            {v.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Video pages"
              className="mt-12 flex items-center justify-center gap-2 font-sans text-sm"
            >
              {page > 1 ? (
                <Link
                  href={page - 1 === 1 ? "/watch/" : `/watch/?page=${page - 1}`}
                  className="px-4 py-2 border border-stone-300 rounded hover:border-iic-navy hover:text-iic-navy transition-colors"
                >
                  ← Newer
                </Link>
              ) : null}
              <span className="px-3 text-stone-500">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={`/watch/?page=${page + 1}`}
                  className="px-4 py-2 border border-stone-300 rounded hover:border-iic-navy hover:text-iic-navy transition-colors"
                >
                  Older →
                </Link>
              ) : null}
            </nav>
          )}
        </div>
      </section>
      <PageSchema path="/watch" type="CollectionPage" />
    </>
  );
}
