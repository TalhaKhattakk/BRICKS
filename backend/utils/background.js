import { waitUntil } from '@vercel/functions';

// Lets work finish after the reply was sent. Vercel would otherwise pause it;
// on a normal server waitUntil does nothing and the work simply carries on.
export const inBackground = (work) => {
  waitUntil(work().catch((error) => console.error('Background work failed:', error.message)));
};
