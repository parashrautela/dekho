// What the workshop sees for each order state.
export const SELLER_STATE = {
  awaiting_deposit: { title: 'Waiting for the deposit.', group: 'Waiting', text: 'Waiting for deposit', tag: 'wait' },
  making: { title: 'Send a photo of each lamp.', group: 'Needs you', text: 'Upload photos', tag: 'wait' },
  review: { title: 'The buyer is checking your photos.', group: 'Waiting', text: 'Buyer is checking', tag: 'wait' },
  approved: { title: 'Pack it and hand it to the courier.', group: 'Needs you', text: 'Pack and hand to courier', tag: 'wait' },
  in_transit: { title: 'The box is on the way.', group: 'Waiting', text: 'On the way', tag: 'wait' },
  delivered: { title: 'The buyer is checking the box.', group: 'Waiting', text: 'Buyer is checking the box', tag: 'wait' },
  claim: { title: 'The buyer reported a problem.', group: 'Needs you', text: 'Buyer reported a problem', tag: 'wait' },
  complete: { title: 'Paid in full.', group: 'Done', text: 'Paid in full', tag: 'ok' },
  refunded: { title: 'This order is closed.', group: 'Done', text: 'Order closed', tag: 'ok' },
};

// The same states from the buyer's side. `action` marks the ones waiting on the buyer.
export const BUYER_STATE = {
  awaiting_deposit: { text: 'Pay your deposit', action: true },
  making: { text: 'Being made' },
  review: { text: 'Check your lamps', action: true },
  approved: { text: 'Waiting for pickup' },
  in_transit: { text: 'On the way' },
  delivered: { text: 'Check your box', action: true },
  claim: { text: 'Payment paused' },
  complete: { text: 'Paid in full' },
  refunded: { text: 'Closed' },
};
