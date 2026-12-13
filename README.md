# Dekho: see your actual lamps before you pay for them

**Try it:** https://dekho-nu.vercel.app (Stripe test mode, card `4242 4242 4242 4242`)

## The problem

A shop abroad, say in the US, wants handmade brass lamps from a small workshop in Moradabad, India. They have never met. The shop is scared to pay first, and the workshop is scared to make lamps without money. Large importers pay an inspector to check goods before paying the balance ([one firm lists $268 to $298 per inspector per day in India](https://www.v-trust.com/en/our-network/quality-control-inspection-services-in-india)). A shop buying $200 of lamps cannot.

## How it works

For a $50 lamp:

1. **30% to order.** The shop pays a deposit and the card is saved.
2. **Photo check.** The workshop sends a photo of each actual lamp. The shop approves or rejects each one. Rejected lamps get their deposit back.
3. **40% when the courier picks up** the approved lamps. Box seal number and weight are recorded.
4. **30% after delivery**, when the shop confirms the box, or after 72 hours.

Ships to the US, UK, Canada, Australia and the UAE, priced in US dollars.

If something is wrong after delivery, the shop reports it and the last 30% is paused. An accepted claim is taken off that payment with a credit note.

**Who pays Dekho:** the shop, $1.50 for each lamp it reviews, with the first check on each order free. Dekho takes no share of the lamp price.

## Stripe usage

| Product | What it does here |
|---|---|
| Checkout | Takes the deposit, collects the delivery address, saves the card for later charges |
| Invoicing | Charges the 40% and 30% to the saved card. A declined card gets a "Pay now" link |
| Refunds | Returns the deposit for each rejected lamp |
| Billing meter | One meter event per order at review, one unit per lamp. A metered $1.50 price turns it into the fee invoice |
| Billing credits | The free first check |
| Credit notes | Takes an accepted claim off the last invoice |
| Customer portal | The shop updates its card; later charges use the new one |
| Payment Links | The workshop sells a single $50 sample |
| Radar | The workshop sees the risk rating of the buyer's card |
| Webhooks | Signature-checked updates when a checkout or invoice is paid. Repeats are harmless |

Charges and refunds use idempotency keys or a state check, so a double click does not move money twice. There is no database: each order is a Stripe Customer, with its state in metadata.

**Two views:** a switch at the top moves between the shop's side (its orders, with the next step first) and the workshop's side (what needs action).

## What is simulated

- Courier pickup and delivery, and the 72-hour timers, are demo buttons.
- Photos are sample pictures picked from a list, with no upload, and they do not show real seals.
- "Noor Brass Works" is a made-up workshop.
- One Stripe test account stands in for both the workshop and Dekho.

## Known gaps

- No logins. Anyone with the link can open the workshop page.
- A claim has no photo upload, and in this demo the workshop decides it. In a real launch Dekho would.
- Seals make a swap easier to catch. They do not make it impossible.

## Before a real launch

Each workshop connects its own Stripe account, so lamp money goes to the workshop and is never passed on by Dekho. It also needs courier tracking, workshop identity checks, export registration and Stripe's approval for Indian exports.

**Not yet proven:** no real shop or workshop has been interviewed.

## Run it

```
npm install
# .env needs STRIPE_SECRET_KEY (a test key) and, for webhooks, STRIPE_WEBHOOK_SECRET
npm run check
npm run build && npm start
```

Next.js, the Stripe Node library and Pika Icons (free set). Sample photos from Unsplash.
