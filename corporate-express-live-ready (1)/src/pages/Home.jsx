export default function Home(){
  return (
    <section className="relative">
      <img
        src="https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1600&auto=format&fit=crop"
        alt="Professional business team in a modern office"
        className="w-full h-[420px] object-cover"
      />
      <div className="absolute inset-0 bg-black/40 flex items-center">
        <div className="max-w-6xl mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-bold text-white">Your Fast Track to Incorporation</h1>
          <p className="mt-3 text-white/90 max-w-2xl">Form your LLC, C‑Corp, S‑Corp or DBA with transparent state fees and expert guidance.</p>
          <a href="/order" className="inline-block mt-6 bg-white text-black rounded-xl px-6 py-3 font-semibold">Start Your Order</a>
        </div>
      </div>
    </section>
  )
}
