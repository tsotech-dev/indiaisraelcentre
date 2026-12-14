export const revalidate = 300

import type { Metadata } from "next";
import { pageMeta } from '@/lib/seo'
import StaticPageHero from "@/components/StaticPageHero";
import ContactForm from "@/components/ContactForm";
import { getGlobal } from "@/lib/payload";
import ContextBlock from '@/components/ContextBlock'
import PageSchema from '@/components/PageSchema'

export const metadata: Metadata = pageMeta({
  path: '/about/contact/media',
  title: "Media Inquiries",
  absoluteTitle: "Media Inquiries | India Israel Centre Press and Media Team",
  description: "Press contact for the India Israel Centre: reach the media team for interview requests, expert comment, event coverage and press information.",
});

export default async function MediaContactPage() {
  const c = await getGlobal("about-contact-media");

  return (
    <>
      <StaticPageHero
        accent="saffron"
        eyebrow="Media"
        title="Media inquiries."
        description="Press contacts, background briefings, and requests for comment."
        crumbs={[
          { label: "About", href: "/about/" },
          { label: "Contact", href: "/about/contact/" },
          { label: "Media" },
        ]}
      />
      <section className="bg-iic-paper border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <p className="text-base text-stone-700 leading-relaxed mb-3">
            {(c?.intro as string | undefined) ?? "Write to"}{" "}
            <a
              href="mailto:research@indiaisraelcentre.org"
              className="text-iic-navy font-semibold underline-anim font-mono text-sm"
            >
              research@indiaisraelcentre.org
            </a>{" "}
            or use the form below.
          </p>
          <p className="text-sm font-sans text-stone-400 italic mb-10">
            {(c?.pressNote as string | undefined) ??
              "Press materials and media resources will be added in due course."}
          </p>
          <ContactForm
            type="media"
            recipientHint="research@indiaisraelcentre.org"
          />
        </div>
      </section>
      <ContextBlock variant="contact" />
      <PageSchema path="/about/contact/media" type="ContactPage" />
    </>
  );
}
