// What the workshop sees for each order state.
export const SELLER_STATE = {
  awaiting_deposit: { group: 'Waiting', text: 'Waiting for deposit', tag: 'wait' },
  making: { group: 'Needs you', text: 'Upload photos', tag: 'wait' },
  review: { group: 'Waiting', text: 'Buyer is checking', tag: 'wait' },
  approved: { group: 'Needs you', text: 'Pack and hand to courier', tag: 'wait' },
  in_transit: { group: 'Waiting', text: 'On the way', tag: 'wait' },
  delivered: { group: 'Waiting', text: 'Buyer is checking the box', tag: 'wait' },
  complete: { group: 'Done', text: 'Paid in full', tag: 'ok' },
  refunded: { group: 'Done', text: 'Order closed', tag: 'ok' },
};
