import { useEffect, useMemo, useState } from 'react'
import pricing from '../../config/pricing.json'

const states = Object.keys(pricing.stateFees).sort()

export default function Order(){
  const [entity, setEntity] = useState('llc')
  const [state, setState] = useState('NY')
  const [addons, setAddons] = useState({ taxid: false, publishing: false })
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [backupName, setBackupName] = useState('')
  const [address, setAddress] = useState('')

  const publishingRequired = useMemo(() => pricing.publishingStates.includes(state), [state])

  useEffect(() => {
    if(!publishingRequired){
      setAddons(prev => ({...prev, publishing:false}))
    }
  }, [publishingRequired])

  const calcTotal = () => {
    const base = pricing.packages[entity].price
    const fee = pricing.stateFees[state] || 0
    const extra = (addons.taxid ? pricing.addons.taxid.price : 0) + 0
    return base + fee + extra
  }

  const total = calcTotal()

  const startCheckout = async (e) => {
    e.preventDefault()
    const body = {
      entity, state, addons,
      customer: { email, fullName, businessName, backupName, address }
    }
    const res = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    const data = await res.json()
    if(data.url){
      window.location.href = data.url
    }else{
      alert(data.error || 'Something went wrong')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold">Start Your Order</h1>
      <p className="text-gray-600 mt-2">Select your services and we’ll calculate the total with your state filing fee.</p>

      <form onSubmit={startCheckout} className="grid md:grid-cols-2 gap-8 mt-8">
        <div className="space-y-6">
          <div>
            <label className="font-semibold">Entity Type</label>
            <select value={entity} onChange={e=>setEntity(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2">
              {Object.entries(pricing.packages).map(([key, p]) => (
                <option key={key} value={key}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold">State</label>
            <select value={state} onChange={e=>setState(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2">
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {publishingRequired && (
              <p className="text-sm text-amber-700 mt-2">Publishing is required in this state. We will send a quote after your order.</p>
            )}
          </div>

          <div>
            <label className="font-semibold">Add-ons</label>
            <div className="mt-2 space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={addons.taxid} onChange={e => setAddons(prev=>({...prev, taxid: e.target.checked}))} />
                <span>State Tax ID (+${(pricing.addons.taxid.price/100).toFixed(2)})</span>
              </label>
              {publishingRequired && (
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={addons.publishing} onChange={e => setAddons(prev=>({...prev, publishing: e.target.checked}))} />
                  <span>LLC Publishing (Get Quote)</span>
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="font-semibold">Full Name</label>
            <input required value={fullName} onChange={e=>setFullName(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold">Email</label>
            <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold">Business Name (Preferred)</label>
            <input value={businessName} onChange={e=>setBusinessName(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold">Backup Name</label>
            <input value={backupName} onChange={e=>setBackupName(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold">Address</label>
            <textarea value={address} onChange={e=>setAddress(e.target.value)} className="mt-2 w-full border rounded-lg px-3 py-2" rows="3" />
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="font-semibold">Summary</p>
            <ul className="text-sm mt-2 space-y-1">
              <li>Package: {pricing.packages[entity].name} — ${ (pricing.packages[entity].price/100).toFixed(2) }</li>
              <li>State fee: ${ ((pricing.stateFees[state]||0)/100).toFixed(2) }</li>
              {addons.taxid && <li>Add-on: State Tax ID — ${ (pricing.addons.taxid.price/100).toFixed(2) }</li>}
              {publishingRequired && addons.publishing && <li>Add-on: LLC Publishing — Get Quote (not charged)</li>}
            </ul>
            <p className="mt-3 font-bold text-lg">Total: ${ (total/100).toFixed(2) }</p>
            <button type="submit" className="mt-4 w-full bg-black text-white rounded-lg px-4 py-2">Proceed to Payment</button>
            <p className="text-xs text-gray-500 mt-2">You will be redirected to Stripe’s secure checkout.</p>
          </div>
        </div>
      </form>
    </div>
  )
}
