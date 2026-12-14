import Link from 'next/link'
import JsonLd from './JsonLd'
import { faqJsonLd } from '@/lib/seo'

const FAQ = [
  {
    q: 'What is the India Israel Centre?',
    a: 'The India Israel Centre is an independent forum for rigorous academic inquiry, policy engagement and public dissemination on the bilateral relationship between India and Israel. It works in academic partnership with the Centre for Israel Studies at O.P. Jindal Global University.',
  },
  {
    q: 'Who leads the India Israel Centre?',
    a: 'The Centre is chaired by Professor Khinvraj Jangid. Its governance, people and academic partners are listed on the About pages.',
  },
  {
    q: 'What does the India Israel Centre publish?',
    a: 'It publishes research papers, policy and issue briefs, and analytical commentary across six thematic pillars: civilizational resilience and national renewal; democratic transformation and sovereign governance; security, stability and counter-terror cooperation; innovation, technology and strategic competitiveness; sustainable and inclusive development; and shared cultural and spiritual heritage.',
  },
  {
    q: 'What is the India Israel Centre Forum?',
    a: 'The Forum convenes scholars, practitioners and senior figures from India, Israel and beyond for lectures, panels, workshops and roundtables on the India-Israel relationship. Past convenings, photographs and recordings are available in the Forum archive and on the Watch page.',
  },
  {
    q: 'How can I contribute to or work with the Centre?',
    a: 'Researchers and practitioners can propose a piece through the Write for Us page, and organisations can reach the Centre through the Partner With Us, Work With Us and Contact pages. Research enquiries can be sent to research@indiaisraelcentre.org.',
  },
  {
    q: 'How do I cite or reuse India Israel Centre research?',
    a: 'Cite the publication by its canonical page URL and attribute it to the named authors and the India Israel Centre. Each paper, brief and commentary page includes a citation block with the details.',
  },
]

export default function HomeFaq() {
  return (
    <section className="bg-white border-t border-stone-200">
      <JsonLd data={faqJsonLd(FAQ)} />
      <div className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="font-display text-3xl font-bold text-stone-900 mb-8">Frequently asked questions</h2>
        <div className="divide-y divide-stone-200 border-y border-stone-200">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="cursor-pointer list-none font-display text-xl font-semibold text-stone-900 flex justify-between gap-4">
                <h3 className="font-display text-xl font-semibold">{f.q}</h3>
                <span aria-hidden className="text-iic-saffron group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-stone-700 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-stone-500">
          More about the Centre: <Link href="/about" className="text-iic-navy underline-anim">About</Link>,{' '}
          <Link href="/research" className="text-iic-navy underline-anim">Research</Link> and{' '}
          <Link href="/forum" className="text-iic-navy underline-anim">Forum</Link>.
        </p>
      </div>
    </section>
  )
}
