import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function Success(){
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function run(){
      if(!sessionId){ setLoading(false); return }
      const res = await fetch(`/api/send-confirmation?session_id=${sessionId}`)
      const data = await res.json()
      setSummary(data)
      setLoading(false)

      if(window.gtag && data && data.gaEvent){
        window.gtag('event','order_completed', data.gaEvent)
      }
    }
    run()
  }, [sessionId])

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold">Thank You – Your Order Has Been Received!</h1>
      <p className="mt-2 text-gray-700">✅ Payment confirmed. Our experts are now filing your order.</p>

      <div className="mt-6 bg-gray-50 p-4 rounded-xl">
        <h2 className="font-semibold mb-2">Next Steps</h2>
        <ol className="list-decimal pl-6 space-y-1 text-gray-700">
          <li>Confirmation email sent — check your inbox (and spam).</li>
          <li>Our team reviews your order for completeness.</li>
          <li>We’ll submit your incorporation paperwork with the state.</li>
          <li>You’ll receive status updates and official documents by email.</li>
        </ol>
      </div>

      {loading ? <p className="mt-6">Loading your receipt...</p> : summary && (
        <div className="mt-6 p-4 border rounded-xl">
          <h3 className="font-semibold text-lg">Order Summary</h3>
          <p className="text-sm text-gray-600">Order ID: {summary.orderId}</p>
          <ul className="mt-2 text-sm space-y-1">
            <li>Customer: {summary.customer?.fullName} ({summary.customer?.email})</li>
            <li>Entity: {summary.entity} • State: {summary.state}</li>
            {summary.addons?.length ? <li>Add-ons: {summary.addons.join(', ')}</li> : null}
            <li>Total Paid: ${(summary.total/100).toFixed(2)} USD</li>
          </ul>
        </div>
      )}
    </div>
  )
}
