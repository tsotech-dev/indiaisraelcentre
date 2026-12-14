import Image from 'next/image'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

type LexicalNode = { type?: string; tag?: string; children?: LexicalNode[] }

/**
 * The page template already owns the H1, so body headings must start at H2 and must not
 * skip levels (an H4 straight after an H2 is a heading-order error). Distinct heading levels
 * found in the content are re-ranked consecutively from H2. Content is copied, never mutated.
 */
function normalizeHeadings(data: SerializedEditorState): SerializedEditorState {
  const levels = new Set<number>()
  const collect = (node: LexicalNode) => {
    if (node.type === 'heading' && node.tag && /^h[1-6]$/.test(node.tag)) levels.add(Number(node.tag[1]))
    node.children?.forEach(collect)
  }
  collect(data.root as unknown as LexicalNode)
  if (levels.size === 0) return data

  const sorted = [...levels].sort((a, b) => a - b)
  const rank = new Map(sorted.map((lvl, i) => [lvl, Math.min(2 + i, 6)]))
  if (sorted.every((lvl) => rank.get(lvl) === lvl)) return data

  const copy = structuredClone(data)
  const rewrite = (node: LexicalNode) => {
    if (node.type === 'heading' && node.tag && /^h[1-6]$/.test(node.tag)) {
      node.tag = `h${rank.get(Number(node.tag[1]))}`
    }
    node.children?.forEach(rewrite)
  }
  rewrite(copy.root as unknown as LexicalNode)
  return copy
}

/* eslint-disable @typescript-eslint/no-explicit-any */
// Links to other websites are marked nofollow and open safely; internal links are untouched.
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  // Inline images: short alt text and a resized copy instead of the full-size upload.
  upload: (args: any) => {
    const { node } = args
    const doc = node?.value
    if (doc && typeof doc === 'object' && typeof doc.url === 'string') {
      const alt = String(doc.alt ?? '').slice(0, 110)
      if (doc.url.startsWith('/') && doc.width && doc.height) {
        return (
          <Image src={doc.url} alt={alt} width={doc.width} height={doc.height} sizes="(min-width: 768px) 720px, 100vw" style={{ height: 'auto' }} />
        )
      }
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={doc.url} alt={alt} loading="lazy" />
    }
    return (defaultConverters as any).upload(args)
  },
  link: (args: any) => {
    const { node, nodesToJSX } = args
    const url: string | undefined = node?.fields?.url
    if (node?.fields?.linkType !== 'internal' && url && /^https?:\/\//i.test(url) && !url.includes('indiaisraelcentre.org')) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer nofollow">
          {nodesToJSX({ nodes: node.children })}
        </a>
      )
    }
    return (defaultConverters as any).link(args)
  },
})
/* eslint-enable @typescript-eslint/no-explicit-any */

export default function RichTextRenderer({
  data,
  className = 'prose max-w-none',
}: {
  data?: SerializedEditorState | null
  className?: string
}) {
  if (!data) return null
  return (
    <div className={className}>
      <RichText data={normalizeHeadings(data)} converters={converters} />
    </div>
  )
}
