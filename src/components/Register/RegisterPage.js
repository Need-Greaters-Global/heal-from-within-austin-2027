'use client'

import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import PageShell from '@/components/PageShell/PageShell'
import { formatPrice } from '@/lib/tickets'
import RegisterForm from './RegisterForm'
import './Register.css'

// The registration page: the tickets on the left, the person and the card on
// the right. It is only drawn while registration is open (src/app/register).

const APPEARANCE = {
  theme: 'night',
  variables: {
    colorPrimary: '#ffffff',
    colorBackground: '#0b2a4a',
    colorText: '#ffffff',
    colorTextSecondary: '#e6ebf1',
    colorDanger: '#ff9aa2',
    borderRadius: '0px',
    fontSizeBase: '16px',
  },
  rules: {
    '.Input': { border: '1px solid rgba(255, 255, 255, 0.45)', boxShadow: 'none' },
    '.Input:focus': { border: '1px solid #ffffff', boxShadow: 'none', outline: 'none' },
  },
}

export default function RegisterPage({ tickets, publishableKey }) {
  const [stripePromise] = useState(() => loadStripe(publishableKey))
  const [ticketId, setTicketId] = useState(tickets[0].id)
  const [done, setDone] = useState(false)
  const ticket = tickets.find((t) => t.id === ticketId)

  if (done) {
    return (
      <PageShell>
        <div className="rg__done" role="status">
          <h1 className="cn__title rg__donetitle">You are registered</h1>
          <p className="cn__note">
            Thank you. Your confirmation is on its way to your inbox, and we will write again with
            the agenda before the conference.
          </p>
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell>
      <div className="cn__body rg__body">
        <div className="cn__left">
          <h1 className="cn__title">Register</h1>

          <fieldset className="rg__tickets">
            <legend className="cn__label">Choose your ticket</legend>
            {tickets.map((t) => (
              <label className="rg__ticket" key={t.id}>
                <input
                  className="rg__radio"
                  type="radio"
                  name="ticket"
                  value={t.id}
                  checked={t.id === ticketId}
                  onChange={() => setTicketId(t.id)}
                />
                <span className="rg__what">
                  <span className="rg__name">{t.label}</span>
                  <span className="rg__who">{t.eligibility}</span>
                  {t.note ? <span className="rg__who">{t.note}</span> : null}
                </span>
                <span className="rg__price">{formatPrice(t.price)}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="cn__right">
          <Elements
            stripe={stripePromise}
            options={{
              mode: 'payment',
              amount: ticket.price,
              currency: 'usd',
              paymentMethodTypes: ['card'],
              appearance: APPEARANCE,
            }}
          >
            <RegisterForm
              ticket={ticket}
              onDone={() => {
                setDone(true)
                window.scrollTo({ top: 0 })
              }}
            />
          </Elements>
        </div>
      </div>
    </PageShell>
  )
}
