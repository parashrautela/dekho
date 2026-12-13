// Pure rules: prices (US cents) and order states. Used by the server, the forms and check.mjs.
export const PRICE = { deposit: 1500, pickup: 2000, delivery: 1500 };
export const LAMP_PRICE = 5000;
export const CHECK_FEE = 150; // per lamp reviewed, billed through a Stripe meter
export const REASONS = { size: 'wrong size', finish: 'wrong finish', damaged: 'damaged' };

const NEXT = {
  awaiting_deposit: ['making'],
  making: ['review', 'refunded'],
  review: ['approved', 'refunded'],
  approved: ['in_transit'],
  in_transit: ['delivered'],
  delivered: ['complete', 'claim'],
  claim: ['complete'],
  complete: [],
  refunded: [],
};
export const canMove = (from, to) => !!NEXT[from]?.includes(to);

// Four sample photos, each showing its own seal tag, so an order is 1 to 4 lamps.
export const MAX_QTY = 4;
export const SHIP_TO = ['US', 'GB', 'CA', 'AU', 'AE'];
export const seal = (i) => `DK-LAMP-${i + 1}`;

export const usd = (cents) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

export function validQty(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= MAX_QTY ? n : null;
}

// One choice per lamp: 'ok' or a rejection reason. Returns null if any lamp is missing one.
export function validReview(choices, qty) {
  const ok = choices.length === qty && choices.every((c) => c === 'ok' || Object.hasOwn(REASONS, c));
  return ok ? choices : null;
}

export const amounts = (lamps) => ({
  deposit: lamps * PRICE.deposit,
  pickup: lamps * PRICE.pickup,
  delivery: lamps * PRICE.delivery,
  total: lamps * LAMP_PRICE,
});

export const CLAIM_REASONS = { damaged: 'arrived damaged', different: 'not the lamp I approved', missing: 'missing from the box' };

// An accepted claim drops $50 per lamp, taken off the last 30% and never below zero.
export const creditFor = (kept, claimed) => Math.min(claimed * LAMP_PRICE, kept * PRICE.delivery);
