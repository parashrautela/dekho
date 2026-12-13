// Run: npm run check
import assert from 'node:assert/strict';
import { CHECK_FEE, amounts, canMove, seal, usd, validQty, validReview } from './lib/money.js';

// Demo order: 4 lamps, 3 approved, 1 rejected.
const refund = amounts(1).deposit;
assert.equal(amounts(4).deposit, 6000);
assert.equal(refund, 1500);
assert.equal(amounts(3).pickup, 6000);
assert.equal(amounts(3).delivery, 4500);
assert.equal(amounts(4).deposit - refund + amounts(3).pickup + amounts(3).delivery, amounts(3).total);
for (let n = 0; n <= 4; n++) {
  const a = amounts(n);
  assert.equal(a.deposit + a.pickup + a.delivery, a.total);
}
assert.equal(usd(15000), '$150');
assert.equal(usd(4 * CHECK_FEE), '$6');
assert.equal(seal(0), 'DK-LAMP-1');

assert.equal(validQty('4'), 4);
for (const bad of ['0', '5', '2.5', '', null, 'x']) assert.equal(validQty(bad), null);
assert.deepEqual(validReview(['ok', 'finish'], 2), ['ok', 'finish']);
for (const bad of [['ok'], ['ok', ''], ['ok', 'no'], ['ok', 'toString']]) assert.equal(validReview(bad, 2), null);

const path = ['awaiting_deposit', 'making', 'review', 'approved', 'in_transit', 'delivered', 'complete'];
path.slice(1).forEach((to, i) => assert.ok(canMove(path[i], to)));
assert.ok(canMove('making', 'refunded') && canMove('review', 'refunded'));
assert.ok(!canMove('awaiting_deposit', 'review'));
assert.ok(!canMove('approved', 'delivered'));
assert.ok(!canMove('approved', 'refunded'));
assert.ok(!canMove('complete', 'delivered'));

console.log('All checks passed.');
