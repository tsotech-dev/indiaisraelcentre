export const revalidate = 300;

import type { Metadata } from "next";
import { pageMeta, splitHeading, absoluteUrl, plainText, ORG_ID, SITE_NAME } from '@/lib/seo'
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Reveal from "@/components/Reveal";
import JsonLd from "@/components/JsonLd";
import { getAnyVideo, getAllVideos, getPublications } from "@/lib/payload";
import { PILLARS } from "@/lib/pillars";
import { pillarLabel, formatDate, publicationPath } from "@/lib/utils";
import ContextBlock from '@/components/ContextBlock'

function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function embedUrl(url: string): string {
  const id = youtubeId(url);
  if (id) return `https://www.youtube.com/embed/${id}?rel=0`;
  // Vimeo
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const video = await getAnyVideo(slug);
  if (!video) return {};
  return pageMeta({
    title: video.title,
    qualifier: "Video",
    // The title leads, so two uploads with the same YouTube description still get distinct snippets.
    description: `${video.title}. ${plainText(video.description)}`,
    fallbackDescription: `${video.title}: a video from the India Israel Centre, covering the India-Israel relationship.`,
    type: "video.other",
    path: `/watch/${video.slug.toLowerCase()}`,
    image: video.thumbnailUrl || undefined,
  });
}

export default async function WatchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const video = await getAnyVideo(slug);
  if (!video) notFound();

  const related = await getAllVideos({
    pillar: video.pillar ?? undefined,
  });
  const others = related.filter((v) => v.slug !== video.slug).slice(0, 2);

  const pillar = PILLARS.find((p) => p.code === video.pillar);
  const readings = video.pillar ? (await getPublications({ pillar: video.pillar, limit: 3 })) : [];

  const videoUrl = video.videoUrl;
  const thumbUrl = video.thumbnailUrl;

  const pageUrl = absoluteUrl(`/watch/${video.slug.toLowerCase()}`);
  const heading = splitHeading(video.title, 52);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    uploadDate: video.date,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    inLanguage: "en",
    ...(thumbUrl && { thumbnailUrl: thumbUrl }),
    ...(videoUrl && { embedUrl: embedUrl(videoUrl) }),
    publisher: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME },
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="relative bg-mesh border-b border-stone-200 overflow-hidden">
        <div
          aria-hidden
          className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-15 pointer-events-none"
          style={{
            background: "radial-gradient(circle, #FF671F 0%, transparent 65%)",
          }}
        />
        <div className="relative max-w-5xl mx-auto px-6 pt-12 pb-16">
          <Breadcrumbs
            crumbs={[
              { label: "Watch", href: "/watch/" },
              { label: video.title },
            ]}
          />
          <div className="text-stone-400 font-normal normal-case tracking-normal">
            {video.pillar && pillarLabel(video.pillar)}
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold leading-[1.02] tracking-tight text-stone-900 max-w-3xl">
            {heading.main}
          </h1>
          {heading.sub && (
            <p className="mt-3 text-xl text-stone-600 font-display max-w-3xl">{heading.sub}</p>
          )}
          <p className="mt-3 text-stone-500 font-display italic">
            {formatDate(video.date)}
          </p>
        </div>
      </section>

      <section className="bg-iic-paper border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <Reveal>
            <div className="relative w-full aspect-video rounded-sm overflow-hidden ring-1 ring-stone-200 bg-black">
              <iframe
                src={embedUrl(videoUrl)}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </Reveal>

          <div className="mt-10 flex flex-col md:flex-row md:items-start gap-8">
            {video.description && (
              <Reveal className="flex-1">
                <p className="text-stone-700 leading-relaxed text-lg whitespace-pre-line break-words">
                  {video.description}
                </p>
              </Reveal>
            )}
            <Reveal delay={80} className="md:w-64 shrink-0">
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
                <div>
                  <div className="text-[10px] font-sans font-bold uppercase tracking-[0.18em] text-stone-400 mb-2">
                    Share
                  </div>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(video.title)}&body=${encodeURIComponent(pageUrl)}`}
                    className="inline-flex items-center gap-2 text-xs font-sans font-semibold bg-stone-900 text-white px-4 py-2.5 hover:bg-iic-navy transition-colors w-full justify-center"
                  >
                    Share via email
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,12 2,6" />
                    </svg>
                  </a>
                  <div className="mt-2 text-[10px] font-mono text-stone-400 break-all">
                    {pageUrl}
                  </div>
                </div>
                {video.pillar && (
                  <div>
                    <div className="text-[10px] font-sans font-bold uppercase tracking-[0.18em] text-stone-400 mb-1">
                      Pillar
                    </div>
                    <Link
                      href={`/research/themes/${video.pillar}`}
                      className="text-sm text-iic-navy underline-anim"
                    >
                      {pillarLabel(video.pillar)}
                    </Link>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-4">About this video</h2>
          <p className="text-stone-700 leading-relaxed">
            This recording was published by the India Israel Centre on {formatDate(video.date)}.
            {pillar ? (
              <> It belongs to the research pillar {pillar.label}, which examines {pillar.shortFraming.charAt(0).toLowerCase() + pillar.shortFraming.slice(1)}</>
            ) : (
              <> It forms part of the Centre&apos;s work on the India-Israel bilateral relationship.</>
            )}{" "}
            The India Israel Centre is an independent forum for academic inquiry and policy engagement, working in
            partnership with the Centre for Israel Studies at O.P. Jindal Global University. Explore{" "}
            <Link href="/research" className="text-iic-navy underline-anim">our research</Link>, the{" "}
            <Link href="/forum" className="text-iic-navy underline-anim">Forum</Link> or{" "}
            <Link href="/watch" className="text-iic-navy underline-anim">more videos</Link>.
          </p>
          {readings.length > 0 && (
            <>
              <h3 className="font-display text-lg font-bold text-stone-900 mt-8 mb-3">Related reading</h3>
              <ul className="space-y-2 list-disc pl-5 text-stone-700">
                {readings.map((r) => (
                  <li key={String(r.id)}>
                    <Link
                      href={publicationPath(String(r.type), String(r.slug)).replace(/\/+$/, "").toLowerCase()}
                      className="text-iic-navy underline-anim"
                    >
                      {String(r.title)}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="bg-white border-b border-stone-200">
          <div className="max-w-5xl mx-auto px-6 py-16">
            <Reveal>
              <h2 className="font-display text-2xl font-bold text-stone-900 mb-8">
                More videos
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {others.map((v, i) => {
                const t = v.thumbnailUrl;
                return (
                  <Reveal key={v.id} delay={i * 80}>
                    <Link
                      href={`/watch/${String(v.slug).toLowerCase()}`}
                      className="group flex gap-4 bg-iic-paper border border-stone-200 rounded-xl overflow-hidden hover-lift hover:border-iic-navy/30 transition-colors p-4"
                    >
                      <div className="relative w-32 shrink-0 aspect-video rounded-sm overflow-hidden bg-iic-ink">
                        {t && (
                          <Image
                            src={t}
                            alt={v.title.slice(0, 110)}
                            fill
                            className="object-cover"
                            sizes="128px"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg
                            className="w-6 h-6 text-white/70"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                      <div className="flex flex-col justify-center min-w-0">
                        <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-iic-saffron mb-1">
                          {formatDate(v.date)}
                        </span>
                        <h3 className="font-display text-sm font-bold text-stone-900 group-hover:text-iic-navy leading-snug transition-colors line-clamp-2">
                          {v.title}
                        </h3>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}
      <ContextBlock variant="video" />
    </>
  );
}
