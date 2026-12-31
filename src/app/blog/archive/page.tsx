import Link from 'next/link'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'

export const revalidate = 86400

export const metadata: Metadata = {
  title: 'NBRC Blog Archive: All Articles',
  description:
    'Browse every NBRCprep article by category. A complete index of NBRC exam study guides, exam strategies, practice tips and career advice in one place.',
  alternates: { canonical: 'https://nbrcprep.app/blog/archive' },
}

function anchorId(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

export default async function BlogArchivePage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
    select: { slug: true, title: true, category: true },
    orderBy: { title: 'asc' },
  })
  const byCategory = new Map<string, { slug: string; title: string }[]>()
  for (const p of posts) {
    const key = p.category || 'Articles'
    const list = byCategory.get(key) ?? []
    list.push({ slug: p.slug, title: p.title })
    byCategory.set(key, list)
  }
  const categories = Array.from(byCategory.keys()).sort()

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-4">Blog Archive</h1>
      <p className="text-lg opacity-80 mb-6">
        Every NBRCprep article in one place, grouped by category. {posts.length} articles across {categories.length} categories.
      </p>
      <nav aria-label="Categories" className="flex flex-wrap gap-2 mb-10">
        {categories.map((cat) => (
          <a key={cat} href={'#' + anchorId(cat)} className="px-3 py-1 rounded-full text-sm border border-current opacity-80 hover:opacity-100">
            {cat} ({byCategory.get(cat)!.length})
          </a>
        ))}
      </nav>
      {categories.map((cat) => (
        <section key={cat} id={anchorId(cat)} className="mb-10">
          <h2 className="text-2xl font-bold mb-4">{cat}</h2>
          <ul className="grid md:grid-cols-2 gap-x-8 gap-y-2">
            {byCategory.get(cat)!.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="text-sm underline hover:no-underline">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-8 text-sm opacity-80">
        Back to the <Link href="/blog" className="underline">latest articles</Link>.
      </p>
    </div>
  )
}
