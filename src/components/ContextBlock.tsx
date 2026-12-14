import Link from 'next/link'

type Variant = 'about' | 'contact' | 'people' | 'forum' | 'research' | 'video'

const COPY: Record<Variant, { heading: string; paras: string[]; links: { label: string; href: string }[] }> = {
  about: {
    heading: 'About the India Israel Centre',
    paras: [
      'The India Israel Centre is an independent forum for rigorous academic inquiry, policy engagement and public dissemination on the bilateral relationship between India and Israel. It works in academic partnership with the Centre for Israel Studies at O.P. Jindal Global University and is chaired by Professor Khinvraj Jangid.',
      'Its work is organised around six research pillars: civilizational resilience and national renewal; democratic transformation and sovereign governance; security, stability and counter-terror cooperation; innovation, technology and strategic competitiveness; sustainable and inclusive development; and shared cultural and spiritual heritage. The Centre publishes papers, briefs and commentary, convenes scholars and practitioners through the Forum, and records its events for public viewing.',
    ],
    links: [
      { label: 'Areas of engagement', href: '/about/areas-of-engagement' },
      { label: 'Governance', href: '/about/governance' },
      { label: 'Research', href: '/research' },
    ],
  },
  contact: {
    heading: 'Working with the India Israel Centre',
    paras: [
      'The India Israel Centre welcomes enquiries from researchers, journalists, institutions and members of the public who follow the India-Israel relationship. Research and general enquiries can be sent to research@indiaisraelcentre.org, and the Centre also has dedicated routes for editorial submissions, media requests and institutional partnerships.',
      'Researchers who would like to contribute analysis can read the Write for Us guidance before sending a pitch. Organisations interested in collaborating on research, convenings or publications can use the Partner With Us page, and people looking to join the Centre can see the Work With Us page. Media requests, including interview and comment requests, go through the media contact page so that the right person can respond.',
    ],
    links: [
      { label: 'Write for us', href: '/about/write-for-us' },
      { label: 'Partner with us', href: '/about/partner-with-us' },
      { label: 'Work with us', href: '/about/work-with-us' },
      { label: 'Media enquiries', href: '/about/contact/media' },
    ],
  },
  people: {
    heading: 'The India Israel Centre team',
    paras: [
      'The India Israel Centre is an independent forum for academic inquiry and policy engagement on the India-Israel relationship, led by its Chair, Professor Khinvraj Jangid, and supported by researchers, editors and advisers who contribute to its publications and convenings.',
      'Members of the Centre write papers, policy briefs and commentary across six research pillars, take part in Forum events and appear in recorded convenings on the Watch page. Their profiles list their roles and, where available, the work they have published with the Centre. The Centre works in academic partnership with the Centre for Israel Studies at O.P. Jindal Global University.',
    ],
    links: [
      { label: 'All people', href: '/about' },
      { label: 'Governance', href: '/about/governance' },
      { label: 'Latest research', href: '/research' },
    ],
  },
  forum: {
    heading: 'About the India Israel Centre Forum',
    paras: [
      'The Forum is the India Israel Centre’s convening programme. It brings together scholars, practitioners and senior figures from India, Israel and beyond for lectures, panels, workshops, roundtables and conferences on the India-Israel relationship, from security and technology to water, agriculture, culture and heritage.',
      'Each convening is documented on its own page, with a summary, photographs, press coverage and, where available, a recording or document. Convenings are linked to the Centre’s six research pillars, so that discussion in the room feeds the papers, briefs and commentary the Centre publishes. The Forum archive lists every past event, and the Watch page collects recordings.',
    ],
    links: [
      { label: 'Forum home', href: '/forum' },
      { label: 'Forum archive', href: '/forum/archive' },
      { label: 'Watch recordings', href: '/watch' },
    ],
  },
  research: {
    heading: 'Research from the India Israel Centre',
    paras: [
      'The India Israel Centre publishes independent research on the India-Israel relationship in three formats: long-form research papers, policy and issue briefs, and shorter analytical commentary. Every publication is attributed to named authors and carries a citation block so that it can be referenced accurately.',
      'Work is organised under six thematic pillars covering civilizational identity, democratic governance, security and counter-terror cooperation, technology and innovation, sustainable development, and shared cultural and spiritual heritage. Readers can browse by format or by pillar, follow new work through the RSS feed, and watch related Forum recordings on the Watch page.',
    ],
    links: [
      { label: 'Research papers', href: '/research/papers' },
      { label: 'Policy briefs', href: '/research/briefs' },
      { label: 'Commentary', href: '/research/commentary' },
      { label: 'Research pillars', href: '/research' },
    ],
  },
  video: {
    heading: 'More from the India Israel Centre',
    paras: [
      'The Watch page collects recordings of India Israel Centre convenings and video analysis of the India-Israel relationship. Videos are linked to the same six research pillars as the Centre’s written work, so each recording can be read alongside related papers, briefs and commentary.',
    ],
    links: [
      { label: 'All videos', href: '/watch' },
      { label: 'Forum archive', href: '/forum/archive' },
      { label: 'Research', href: '/research' },
    ],
  },
}

/** A short, factual description of the Centre with onward links, for pages that would otherwise be thin. */
export default function ContextBlock({ variant }: { variant: Variant }) {
  const c = COPY[variant]
  return (
    <section className="bg-white border-t border-stone-200">
      <div className="max-w-3xl mx-auto px-6 py-14">
        <h2 className="font-display text-2xl font-bold text-stone-900 mb-4">{c.heading}</h2>
        {c.paras.map((p) => (
          <p key={p.slice(0, 24)} className="text-stone-700 leading-relaxed mb-4">
            {p}
          </p>
        ))}
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-sans">
          {c.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-iic-navy underline-anim">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
