import Stripe from 'stripe'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

function receiptHtml({ customer, entity, state, addons, total, orderId }){
  const addOnLines = addons.length ? addons.map(a=>`<li>${a}</li>`).join('') : '<li>None</li>'
  return `
  <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:24px">
    <h2 style="margin:0 0 12px 0">Corporate Express</h2>
    <p style="margin:0;color:#555">Your Fast Track to Incorporation</p>
    <hr style="margin:16px 0;border:0;border-top:1px solid #eee" />
    <h3 style="margin-bottom:8px">Thank you for your order!</h3>
    <p>We’ve received your details and payment. Our experts are now filing your incorporation.</p>
    <div style="background:#f7f7f7;border:1px solid #eee;border-radius:8px;padding:16px;margin:16px 0">
      <p style="margin:0 0 6px 0"><strong>Order ID:</strong> ${orderId}</p>
      <p style="margin:0 0 6px 0"><strong>Customer:</strong> ${customer.fullName} (${customer.email})</p>
      <p style="margin:0 0 6px 0"><strong>Entity:</strong> ${entity} • <strong>State:</strong> ${state}</p>
      <p style="margin:0 0 6px 0"><strong>Add-ons:</strong></p>
      <ul style="margin:6px 0 0 18px">${addOnLines}</ul>
      <p style="margin:12px 0 0 0"><strong>Total Paid:</strong> $${(total/100).toFixed(2)} USD</p>
    </div>
    <p style="color:#555">You’ll receive status updates and your official documents by email.</p>
    <hr style="margin:16px 0;border:0;border-top:1px solid #eee" />
    <p style="font-size:12px;color:#666">Corporate Express • info@corp-xpress.com</p>
  </div>`
}

function adminHtml({ customer, entity, state, addons, total, orderId }){
  const addOnLines = addons.length ? addons.map(a=>`<li>${a}</li>`).join('') : '<li>None</li>'
  return `
  <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:24px">
    <h2 style="margin:0 0 12px 0">📥 New Order Received</h2>
    <p style="margin:0;color:#555">Automatic notification from your website</p>
    <hr style="margin:16px 0;border:0;border-top:1px solid #eee" />
    <div style="background:#f7f7f7;border:1px solid #eee;border-radius:8px;padding:16px;margin:16px 0">
      <p style="margin:0 0 6px 0"><strong>Order ID:</strong> ${orderId}</p>
      <p style="margin:0 0 6px 0"><strong>Customer:</strong> ${customer.fullName} (${customer.email})</p>
      <p style="margin:0 0 6px 0"><strong>Business Name:</strong> ${customer.businessName} (backup: ${customer.backupName})</p>
      <p style="margin:0 0 6px 0"><strong>Address:</strong> ${customer.address}</p>
      <p style="margin:0 0 6px 0"><strong>Entity:</strong> ${entity} • <strong>State:</strong> ${state}</p>
      <p style="margin:0 0 6px 0"><strong>Add-ons:</strong></p>
      <ul style="margin:6px 0 0 18px">${addOnLines}</ul>
      <p style="margin:12px 0 0 0"><strong>Total Paid:</strong> $${(total/100).toFixed(2)} USD</p>
    </div>
  </div>`
}

export default async function handler(req, res){
  const session_id = req.query.session_id
  if(!session_id) return res.status(400).json({ error: 'Missing session_id' })

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  try{
    const session = await stripe.checkout.sessions.retrieve(session_id)
    if(session.payment_status !== 'paid'){
      return res.status(400).json({ error: 'Payment not completed' })
    }
    const md = session.metadata || {}
    const customer = {
      email: session.customer_details?.email || session.customer_email || md.email,
      fullName: md.fullName || session.customer_details?.name || 'Customer',
      businessName: md.businessName || '',
      backupName: md.backupName || '',
      address: md.address || ''
    }
    const entity = md.entity || 'N/A'
    const state = md.state || 'N/A'
    const addons = (md.addons ? md.addons.split('|').filter(Boolean) : [])
    const total = session.amount_total || 0
    const orderId = session.id

    // Send emails
    if(process.env.FROM_EMAIL){
      await resend.emails.send({
        from: process.env.FROM_EMAIL,
        to: customer.email,
        subject: "✅ Your Corporate Express order has been received",
        html: receiptHtml({ customer, entity, state, addons, total, orderId })
      })
      await resend.emails.send({
        from: process.env.FROM_EMAIL,
        to: process.env.FROM_EMAIL,
        subject: "📥 New order received – Corporate Express",
        html: adminHtml({ customer, entity, state, addons, total, orderId })
      })
    }

    const gaEvent = {
      event_category: "ecommerce",
      event_label: "Business Formation Order",
      value: (total/100),
      currency: "USD",
      entity_type: entity,
      addons: addons,
      state: state
    }

    return res.status(200).json({ ok: true, orderId, customer, entity, state, addons, total, gaEvent })
  }catch(e){
    return res.status(500).json({ error: e.message })
  }
}
