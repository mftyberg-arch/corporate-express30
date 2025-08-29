import matter from 'gray-matter'
import { marked } from 'marked'
import { useParams } from 'react-router-dom'

const modules = import.meta.glob('/content/blog/*.md', { as: 'raw', eager: true })

export default function BlogPost(){
  const { slug } = useParams()
  const raw = modules[`/content/blog/${slug}.md`]
  if(!raw) return <div className="max-w-3xl mx-auto px-6 py-10">Post not found.</div>
  const { data, content } = matter(raw)
  return (
    <article className="max-w-3xl mx-auto px-6 py-10 prose">
      {data.image && <img src={data.image} alt={data.title} className="w-full rounded-xl mb-4" />}
      <h1 className="!mb-2">{data.title}</h1>
      <p className="text-sm text-gray-500">By {data.author} • {new Date(data.date).toLocaleDateString()}</p>
      <div className="mt-6" dangerouslySetInnerHTML={{ __html: marked.parse(content) }} />
    </article>
  )
}
