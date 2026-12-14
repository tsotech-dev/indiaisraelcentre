export const revalidate = 300

import type { Metadata } from "next";
import { pageMeta, absoluteUrl, plainText, ORG_ID, SITE_NAME } from "@/lib/seo";
import { notFound } from "next/navigation";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import RichTextRenderer from "@/components/RichTextRenderer";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import { getPerson, getPublications } from "@/lib/payload";
import { formatDate, formatLabel, publicationPath } from "@/lib/utils";
import { PILLARS } from "@/lib/pillars";
import ContextBlock from '@/components/ContextBlock'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) return {};
  return pageMeta({
    title: person.name,
    qualifier: person.role,
    description: person.bio,
    fallbackDescription: `${person.name} is ${person.role} at the India Israel Centre, an independent forum for academic dialogue and policy research on India-Israel relations.`,
    type: "profile",
    path: `/about/people/${person.slug.toLowerCase()}`,
  });
}

function normaliseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(dr|prof|professor|mr|mrs|ms|amb|ambassador|shri|smt)\b\.?/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function pillarDisplay(code: string): string {
  const p = PILLARS.find((x) => x.code === code);
  if (!p) return code;
  return `${p.numeral}. ${p.label}`;
}

export default async function PersonProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) notFound();

  const STATIC_PHOTOS: Record<string, string> = {
    "khinvraj-jangid": "/images/Khinvraj-Jangid.png",
  };

  const photoUrl =
    person.photo && typeof person.photo === "object" && "url" in person.photo
      ? (person.photo.url as string | null)
      : (STATIC_PHOTOS[person.slug as string] ?? null);

  const initials = person.name
    .split(" ")
    .map((n: string) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");

  const areas =
    (person.areasOfFocus as { item: string }[] | null | undefined)?.map(
      (a) => a.item
    ) ?? [];
  const pillarAffs =
    (person.pillarAffiliations as
      | { pillarCode: string; role: "primary" | "secondary" }[]
      | null
      | undefined) ?? [];
  const externals =
    (person.externalAffiliations as { item: string }[] | null | undefined)?.map(
      (a) => a.item
    ) ?? [];

  const personKey = normaliseName(person.name);
  const allPubs = await getPublications({ limit: 500 });
  const ownPubs = allPubs.filter((pub) =>
    (pub.authors as { name: string }[] | null | undefined)?.some(
      (a) => normaliseName(a.name) === personKey
    )
  );

  const personUrl = absoluteUrl(`/about/people/${person.slug.toLowerCase()}`);
  const bioText = plainText(person.bio).replace(/\s+/g, " ").trim();
  // A name alone is too short to describe a page; the role makes the H1 say who this is.
  const h1Text =
    person.name.length >= 20
      ? person.name
      : person.role && `${person.name}, ${person.role}`.length <= 60
        ? `${person.name}, ${person.role}`
        : `${person.name}, ${SITE_NAME}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${personUrl}#person`,
    name: person.name.trim(),
    ...(person.role && { jobTitle: person.role }),
    url: personUrl,
    worksFor: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME },
    ...(bioText && { description: bioText.slice(0, 300) }),
    ...(photoUrl && { image: photoUrl.startsWith("http") ? photoUrl : absoluteUrl(photoUrl) }),
    ...(person.email && { email: person.email }),
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="relative bg-mesh border-b border-stone-200 overflow-hidden">
        <div
          aria-hidden
          className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-15"
          style={{
            background: "radial-gradient(circle, #FF671F 0%, transparent 65%)",
          }}
        />
        <div className="relative max-w-5xl mx-auto px-6 pt-12 pb-16">
          <Breadcrumbs
            crumbs={[
              { label: "About", href: "/about/" },
              { label: person.name },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-end mt-2">
            <div className="md:col-span-4">
              <div className="relative aspect-square rounded-sm overflow-hidden bg-gradient-to-br from-iic-saffron via-iic-saffron-deep to-iic-navy ring-1 ring-iic-saffron/20">
                {photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt={person.name}
                    width={480}
                    height={480}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="absolute inset-0 bg-grid opacity-20" />
                    <span className="font-display text-7xl font-bold text-white relative">
                      {initials || person.name[0]}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-8 animate-fade-up">
              <div className="text-[11px] font-sans font-bold uppercase tracking-[0.24em] text-iic-saffron mb-3">
                / People
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.05] tracking-tight text-stone-900 mb-3">
                {h1Text}
              </h1>
              <p className="text-lg md:text-xl text-stone-500 font-display italic font-light mb-5">
                {person.role}
              </p>
              {person.email && (
                <a
                  href={`mailto:${person.email}`}
                  className="text-sm font-sans font-semibold text-iic-navy underline-anim font-mono"
                >
                  {person.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {person.bio && (
        <section className="bg-iic-paper border-b border-stone-200">
          <div className="max-w-3xl mx-auto px-6 py-14">
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-6">
              Bio
            </h2>
            <RichTextRenderer data={person.bio} className="prose max-w-none" />
          </div>
        </section>
      )}

      {areas.length > 0 && (
        <section className="bg-white border-b border-stone-200">
          <div className="max-w-3xl mx-auto px-6 py-14">
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-6">
              Areas of focus
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-stone-700 leading-relaxed">
              {areas.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* {pillarAffs.length > 0 && (
        <section className="bg-iic-paper border-b border-stone-200">
          <div className="max-w-3xl mx-auto px-6 py-14">
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-6">
              Pillar affiliations
            </h2>
            <ul className="space-y-2 text-stone-700 leading-relaxed">
              {pillarAffs.map((p, i) => (
                <li key={i}>
                  {pillarDisplay(p.pillarCode)}{' '}
                  <span className="text-stone-500">({p.role})</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )} */}

      <section className="bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-6">
            Publications and external work
          </h2>
          {ownPubs.length > 0 && (
            <ul className="space-y-4 mb-8">
              {ownPubs.map((pub) => (
                <li key={pub.id}>
                  <Link
                    href={publicationPath(pub.type, pub.slug)}
                    className="group block"
                  >
                    <span className="text-[10px] font-sans font-bold uppercase tracking-[0.14em] text-iic-saffron-deep mr-2">
                      {formatLabel(pub.type)}
                    </span>
                    {pub.publishedDate && (
                      <span className="text-xs text-stone-400">
                        {formatDate(pub.publishedDate)}
                      </span>
                    )}
                    <span className="block font-display text-lg font-semibold text-stone-900 group-hover:text-iic-navy transition-colors">
                      {pub.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {externals.length > 0 ? (
            <ul className="list-disc pl-6 space-y-2 text-stone-700 leading-relaxed">
              {externals.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          ) : (
            ownPubs.length === 0 && (
              <p className="text-sm text-stone-500 italic">
                Auto-populated from the Centre&rsquo;s database. External
                publications list to be added.
              </p>
            )
          )}
        </div>
      </section>
      <ContextBlock variant="people" />
    </>
  );
}
