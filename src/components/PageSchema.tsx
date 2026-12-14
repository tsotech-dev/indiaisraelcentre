import JsonLd from './JsonLd'
import { webPageJsonLd } from '@/lib/seo'

type Kind = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage'

export default function PageSchema({ path, type, name, description }: { path: string; type?: Kind; name?: string; description?: string }) {
  return <JsonLd data={webPageJsonLd({ type, path, name, description })} />
}
