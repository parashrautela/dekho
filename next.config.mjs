// Importing this refuses to start or build without a Stripe test key.
import './lib/stripe.js';
import { existsSync } from 'node:fs';

// Real photos (public/lamps/lampN.jpg) replace the drawings on the next build.
const LAMP_JPGS = [1, 2, 3, 4].filter((n) => existsSync(`public/lamps/lamp${n}.jpg`)).join('');

export default { env: { LAMP_JPGS } };
