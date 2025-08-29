import Stripe from 'stripe'
import pricing from '../config/pricing.json' assert { type: 'json' }

export default async function handler(req, res){
  if(req.method !== 'POST'){
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const { entity, state, addons, customer } = req.body || {}

  if(!entity || !state || !customer?.email){
    return res.status(400).json({ error: 'Missing required fields' })
  }

  const base = pricing.packages[entity]?.price || 0
  const fee = pricing.stateFees[state] || 0
  const addOnsList = []
  let addOnTotal = 0
  if(addons?.taxid){
    addOnTotal += pricing.addons.taxid.price
    addOnsList.push('State Tax ID')
  }
  if(addons?.publishing && pricing.publishingStates.includes(state)){
    addOnsList.push('LLC Publishing (quote)')
  }

  const total = base + fee + addOnTotal
  if(total <= 0){
    return res.status(400).json({ error: 'Invalid total' })
  }

  try{
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${pricing.packages[entity].name} (${state})`,
            description: addOnsList.length ? `Add-ons: ${addOnsList.join(', ')}` : undefined,
          },
          unit_amount: total
        },
        quantity: 1
      }],
      customer_email: customer.email,
      metadata: {
        entity, state,
        addons: addOnsList.join('|'),
        fullName: customer.fullName || '',
        businessName: customer.businessName || '',
        backupName: customer.backupName || '',
        address: customer.address || ''
      },
      success_url: `${req.headers.origin || 'https://corp-xpress.com'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin || 'https://corp-xpress.com'}/cancel`
    })
    return res.status(200).json({ url: session.url })
  }catch(e){
    return res.status(500).json({ error: e.message })
  }
}
