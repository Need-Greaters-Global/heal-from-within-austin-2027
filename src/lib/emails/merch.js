// Merchandise order emails: the buyer's receipt with the pickup code, and a
// heads-up to the admins. Same hand-rolled inline-style HTML as lounge.js;
// the buyer's own words are escaped for the same reason.

import { sendEmail, notifyAdmins, EMAIL_FROM as FROM, ADMIN_TO } from '@/lib/resend'
import { getProduct, formatMerchPrice, formatSize } from '@/lib/merch'

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}

// "Future of PEPMED T-Shirt (Ivory), M"
export function describeLine(item) {
  const product = getProduct(item.productId)
  const name = product ? `${product.label} (${product.colour})` : item.productId
  const size = formatSize(item.size)
  return size ? `${name}, ${size}` : name
}

function itemRows(items) {
  return items.map((item) => `
    <tr>
      <td style="padding: 8px 0; font-size: 15px; color: #1A2B3C; border-bottom: 1px solid #E2E8F0;">
        ${escapeHtml(describeLine(item))} <span style="color: #7A8B9C;">× ${item.quantity}</span>
      </td>
      <td style="padding: 8px 0; font-size: 15px; color: #1A2B3C; text-align: right; border-bottom: 1px solid #E2E8F0;">
        ${formatMerchPrice(item.unitAmount * item.quantity)}
      </td>
    </tr>`).join('')
}

export async function sendMerchConfirmation(order) {
  await sendEmail({
    from: FROM,
    to: order.email,
    subject: `Your PepMed 2026 Shop Order — Pickup Code ${order.pickupCode}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; margin-bottom: 24px;">
          Order Confirmed
        </h1>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Dear ${escapeHtml(order.firstName)},
        </p>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Thank you for your order from the PepMed 2026 pop-up shop. Show the code below at the
          shop during the congress to collect your items.
        </p>
        <div style="background: #0F1923; color: #FFFFFF; padding: 28px 24px; margin-bottom: 24px; text-align: center;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em; color: #A9ADB2; margin: 0 0 8px;">Pickup code</p>
          <p style="font-family: 'JetBrains Mono', 'Courier New', monospace; font-size: 34px; font-weight: 700; letter-spacing: 0.2em; margin: 0;">${escapeHtml(order.pickupCode)}</p>
        </div>
        <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Your items</p>
          <table style="width: 100%; border-collapse: collapse;">
            ${itemRows(order.items)}
            <tr>
              <td style="padding: 12px 0 0; font-size: 15px; font-weight: 700; color: #1A2B3C;">Total paid</td>
              <td style="padding: 12px 0 0; font-size: 15px; font-weight: 700; color: #1A2B3C; text-align: right;">${formatMerchPrice(order.amount)}</td>
            </tr>
          </table>
        </div>
        <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Collect at</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>PepMed 2026 Pop-Up Shop</strong></p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;">Four Seasons Hotel Washington, DC · September 17–18, 2026</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0;">Ordered by ${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)}</p>
        </div>
        <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6;">
          Questions about your order? Email <a href="mailto:conference@pepmed.org" style="color: #5B9EA5;">conference@pepmed.org</a>
        </p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
        <p style="font-size: 11px; color: #7A8B9C;">
          American Academy of Peptide Medicine<br />
          PepMed 2026 · Washington, DC
        </p>
      </div>
    `,
  })
}

// Who hears about each paid order. Sep 17 2026 (Sara, day one): the booth
// needs "the notifications of who has purchased things", so the shop has its
// own list — SHOP_NOTIFY_EMAIL, comma-separated — falling back to the
// organisers' ADMIN_TO. Kept separate so booth staff are not copied on every
// registration and contact-form mail as well.
export const SHOP_NOTIFY_TO = (process.env.SHOP_NOTIFY_EMAIL || '')
  .split(',')
  .map((address) => address.trim())
  .filter(Boolean)

export async function notifyMerchOrder(order) {
  await notifyAdmins({
    from: FROM,
    to: SHOP_NOTIFY_TO.length ? SHOP_NOTIFY_TO : ADMIN_TO,
    subject: `Shop order ${order.pickupCode}: ${order.firstName} ${order.lastName} — ${formatMerchPrice(order.amount)}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
        <h2 style="font-size: 18px; margin-bottom: 16px;">New Pop-Up Shop Order</h2>
        <p><strong>Pickup code:</strong> ${escapeHtml(order.pickupCode)}</p>
        <p><strong>Name:</strong> ${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(order.email)}</p>
        ${order.phone ? `<p><strong>Phone:</strong> ${escapeHtml(order.phone)}</p>` : ''}
        <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">${itemRows(order.items)}</table>
        <p style="margin-top: 12px;"><strong>Total:</strong> ${formatMerchPrice(order.amount)}</p>
      </div>
    `,
  })
}
