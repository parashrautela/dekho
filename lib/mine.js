// Which orders were placed from this browser, so the buyer gets a list and the presenter can switch views.
// Each entry is id.token and the token is checked again on use, so an edited cookie opens nothing.
import { cookies } from 'next/headers';

const NAME = 'dekho_orders';

export async function myOrders() {
  const value = (await cookies()).get(NAME)?.value || '';
  return value.split('|').filter(Boolean).map((entry) => entry.split('.'));
}

// Only server actions may set cookies.
export async function remember(o) {
  const rest = (await myOrders()).filter(([id]) => id !== o.id);
  const value = [[o.id, o.metadata.token], ...rest].slice(0, 8).map((entry) => entry.join('.')).join('|');
  (await cookies()).set(NAME, value, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30, secure: process.env.VERCEL === '1' });
}
