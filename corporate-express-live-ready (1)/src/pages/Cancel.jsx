export default function Cancel(){
  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold">Payment Canceled</h1>
      <p className="mt-2 text-gray-700">No worries — your card was not charged. You can resume your order anytime.</p>
      <a href="/order" className="inline-block mt-6 bg-black text-white rounded-lg px-4 py-2">Back to Order</a>
    </div>
  )
}
