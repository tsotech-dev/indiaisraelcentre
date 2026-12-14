export const revalidate = 300

import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import StaticPageHero from '@/components/StaticPageHero'
import ContactForm from '@/components/ContactForm'
import { getGlobal } from '@/lib/payload'
import ContextBlock from '@/components/ContextBlock'
import PageSchema from '@/components/PageSchema'

export const metadata: Metadata = pageMeta({
  path: '/about/partner-with-us',
  title: "Partner with Us",
  absoluteTitle: "Partner with Us | India Israel Centre Collaborations",
  description: "Explore institutional partnerships with the India Israel Centre and learn how organisations can collaborate on research, convenings and public programmes.",
});

const DEFAULTS = {
  paragraph1: 'The Centre considers institutional partnerships with bodies that work on overlapping questions or complementary geographies.',
  paragraph2: 'We do not run a formal partnership programme. Each partnership is considered individually on the basis of intellectual fit, institutional independence, and the specific collaboration proposed. Arrangements may include joint convenings, co-authored research, visiting fellowships, or shared editorial projects.',
  paragraph3: 'Please use the form below to introduce your institution. We respond within ten working days.',
}

export default async function PartnerPage() {
  const c = await getGlobal('about-partner-with-us')

  return (
    <>
      <StaticPageHero
        accent="gold"
        eyebrow="Partnerships"
        title="Partner with us."
        description="Institutional partnerships with research centres, universities, think tanks, and foundations."
        crumbs={[{ label: 'About', href: '/about' }, { label: 'Partner with us' }]}
      />
      <section className="bg-iic-paper border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-6 py-14 space-y-5 text-stone-700 leading-relaxed text-lg">
          <p>{(c?.paragraph1 as string | undefined) ?? DEFAULTS.paragraph1}</p>
          <p>{(c?.paragraph2 as string | undefined) ?? DEFAULTS.paragraph2}</p>
          <p>{(c?.paragraph3 as string | undefined) ?? DEFAULTS.paragraph3}</p>
        </div>
      </section>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <ContactForm type="partner" />
        </div>
      </section>
      <ContextBlock variant="contact" />
      <PageSchema path="/about/partner-with-us" type="WebPage" />
    </>
  )
}
