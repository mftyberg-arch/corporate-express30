import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './index.css'
import Home from './pages/Home.jsx'
import Order from './pages/Order.jsx'
import Success from './pages/Success.jsx'
import Cancel from './pages/Cancel.jsx'
import BlogIndex from './pages/BlogIndex.jsx'
import BlogPost from './pages/BlogPost.jsx'

function Layout({ children }){
  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-4 shadow-sm bg-white">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">Corporate Express</Link>
          <nav className="flex gap-6 text-sm">
            <Link to="/order" className="hover:underline">Order</Link>
            <Link to="/blog" className="hover:underline">Blog</Link>
            <a href="#contact" className="hover:underline">Contact</a>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="px-6 py-10 bg-gray-50 mt-16" id="contact">
        <div className="max-w-6xl mx-auto">
          <p className="font-semibold">Corporate Express — Your Fast Track to Incorporation</p>
          <p className="text-sm text-gray-600">Email: info@corp-xpress.com</p>
        </div>
      </footer>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/order" element={<Layout><Order /></Layout>} />
        <Route path="/success" element={<Layout><Success /></Layout>} />
        <Route path="/cancel" element={<Layout><Cancel /></Layout>} />
        <Route path="/blog" element={<Layout><BlogIndex /></Layout>} />
        <Route path="/blog/:slug" element={<Layout><BlogPost /></Layout>} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
