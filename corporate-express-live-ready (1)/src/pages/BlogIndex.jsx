import matter from 'gray-matter'
import { Link } from 'react-router-dom'

const modules = import.meta.glob('/content/blog/*.md', { as: 'raw', eager: true })

const posts = Object.entries(modules).map(([path, raw]) => {
  const { data, content } = matter(raw)
  const slug = path.split('/').pop().replace(/\.md$/, '')
  return { ...data, slug, excerpt: content.slice(0, 180) + '...' }
}).sort((a,b) => new Date(b.date) - new Date(a.date))

export default function BlogIndex(){
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold">Insights & Guides</h1>
      <div className="grid md:grid-cols-3 gap-6 mt-6">
        {posts.map(p => (
          <Link to={`/blog/${p.slug}`} key={p.slug} className="border rounded-xl overflow-hidden hover:shadow-md transition">
            {p.image && <img src={p.image} alt={p.title} className="w-full h-40 object-cover" />}
            <div className="p-4">
              <p className="text-xs text-gray-500">{new Date(p.date).toLocaleDateString()}</p>
              <h2 className="font-semibold mt-1">{p.title}</h2>
              <p className="text-sm text-gray-600 mt-2">{p.description || p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
